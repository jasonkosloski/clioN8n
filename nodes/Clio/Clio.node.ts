import type {
	IExecuteFunctions,
	IDataObject,
	ILoadOptionsFunctions,
	INodeExecutionData,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import { clioApiRequest, clioApiRequestAllItems, defaultFields } from './GenericFunctions';

import { contactOperations, contactFields } from './descriptions/ContactDescription';
import { matterOperations, matterFields } from './descriptions/MatterDescription';
import { taskOperations, taskFields } from './descriptions/TaskDescription';
import { activityOperations, activityFields } from './descriptions/ActivityDescription';
import {
	calendarEntryOperations,
	calendarEntryFields,
} from './descriptions/CalendarEntryDescription';
import { noteOperations, noteFields } from './descriptions/NoteDescription';
import { billOperations, billFields } from './descriptions/BillDescription';
import { documentOperations, documentFields } from './descriptions/DocumentDescription';
import { folderOperations, folderFields } from './descriptions/FolderDescription';
import {
	communicationOperations,
	communicationFields,
} from './descriptions/CommunicationDescription';
import { userOperations, userFields } from './descriptions/UserDescription';
import {
	relationshipOperations,
	relationshipFields,
} from './descriptions/RelationshipDescription';
import {
	customFieldOperations,
	customFieldFields,
} from './descriptions/CustomFieldDescription';

// Maps node resource names to Clio API endpoint names
const resourceToEndpoint: Record<string, string> = {
	contact: 'contacts',
	matter: 'matters',
	task: 'tasks',
	activity: 'activities',
	calendarEntry: 'calendar_entries',
	note: 'notes',
	bill: 'bills',
	document: 'documents',
	folder: 'folders',
	communication: 'communications',
	user: 'users',
	relationship: 'relationships',
	customField: 'custom_fields',
};

// Maps node resource names to defaultFields keys
const resourceToFieldsKey: Record<string, string> = {
	contact: 'contact',
	matter: 'matter',
	task: 'task',
	activity: 'activity',
	calendarEntry: 'calendar_entry',
	note: 'note',
	bill: 'bill',
	document: 'document',
	folder: 'folder',
	communication: 'communication',
	user: 'user',
	relationship: 'relationship',
	customField: 'custom_field',
};

function getFieldsForResource(resource: string): string {
	const key = resourceToFieldsKey[resource] || resource;
	return defaultFields[key] || 'id,etag';
}

export class Clio implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Clio',
		name: 'clio',
		icon: 'file:clio.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with the Clio legal practice management API',
		defaults: {
			name: 'Clio',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'clioOAuth2Api',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Activity', value: 'activity' },
					{ name: 'Bill', value: 'bill' },
					{ name: 'Calendar Entry', value: 'calendarEntry' },
					{ name: 'Communication', value: 'communication' },
					{ name: 'Contact', value: 'contact' },
					{ name: 'Custom Field', value: 'customField' },
					{ name: 'Document', value: 'document' },
					{ name: 'Folder', value: 'folder' },
					{ name: 'Matter', value: 'matter' },
					{ name: 'Note', value: 'note' },
					{ name: 'Relationship', value: 'relationship' },
					{ name: 'Task', value: 'task' },
					{ name: 'User', value: 'user' },
				],
				default: 'contact',
			},
			...contactOperations,
			...contactFields,
			...matterOperations,
			...matterFields,
			...taskOperations,
			...taskFields,
			...activityOperations,
			...activityFields,
			...calendarEntryOperations,
			...calendarEntryFields,
			...noteOperations,
			...noteFields,
			...billOperations,
			...billFields,
			...documentOperations,
			...documentFields,
			...folderOperations,
			...folderFields,
			...communicationOperations,
			...communicationFields,
			...userOperations,
			...userFields,
			...relationshipOperations,
			...relationshipFields,
			...customFieldOperations,
			...customFieldFields,
		],
	};

	methods = {
		loadOptions: {
			async getContacts(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const data = await clioApiRequestAllItems.call(this, 'GET', '/contacts', {}, {
					fields: 'id,name,first_name,last_name,type',
				});
				return data.map((c) => ({
					name: (c.name as string) || `${c.first_name} ${c.last_name}`,
					value: c.id as number,
				}));
			},
			async getMatters(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const data = await clioApiRequestAllItems.call(this, 'GET', '/matters', {}, {
					fields: 'id,display_number,description',
				});
				return data.map((m) => ({
					name: `${m.display_number || ''} ${m.description || ''}`.trim(),
					value: m.id as number,
				}));
			},
			async getUsers(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const data = await clioApiRequestAllItems.call(this, 'GET', '/users', {}, {
					fields: 'id,name',
					enabled: 'true',
				});
				return data.map((u) => ({
					name: u.name as string,
					value: u.id as number,
				}));
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;
		const endpoint = resourceToEndpoint[resource];
		const fields = getFieldsForResource(resource);

		for (let i = 0; i < items.length; i++) {
			try {
				let responseData: IDataObject | IDataObject[];

				// ---------------------------------------------------------------
				//                          Contact
				// ---------------------------------------------------------------
				if (resource === 'contact') {
					if (operation === 'create') {
						const type = this.getNodeParameter('type', i) as string;
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
						const body: IDataObject = { type };

						if (type === 'Person') {
							body.first_name = this.getNodeParameter('firstName', i) as string;
							body.last_name = this.getNodeParameter('lastName', i) as string;
						} else {
							body.name = this.getNodeParameter('name', i) as string;
						}

						if (additionalFields.email) {
							body.email_addresses = [
								{ name: 'Work', address: additionalFields.email, default_email: true },
							];
						}
						if (additionalFields.phoneNumber) {
							body.phone_numbers = [
								{ name: 'Work', number: additionalFields.phoneNumber, default_phone: true },
							];
						}
						if (additionalFields.title) body.title = additionalFields.title;

						const response = await clioApiRequest.call(this, 'POST', `/${endpoint}`, {
							data: body,
						}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const contactId = this.getNodeParameter('contactId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/${endpoint}/${contactId}`);
					} else if (operation === 'get') {
						const contactId = this.getNodeParameter('contactId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${contactId}`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = { fields };

						if (filters.query) query.query = filters.query;
						if (filters.type) query.type = filters.type;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(this, 'GET', `/${endpoint}`, {}, query);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(this, 'GET', `/${endpoint}`, {}, query);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const contactId = this.getNodeParameter('contactId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.firstName) body.first_name = updateFields.firstName;
						if (updateFields.lastName) body.last_name = updateFields.lastName;
						if (updateFields.name) body.name = updateFields.name;
						if (updateFields.title) body.title = updateFields.title;
						if (updateFields.email) {
							body.email_addresses = [
								{ name: 'Work', address: updateFields.email, default_email: true },
							];
						}
						if (updateFields.phoneNumber) {
							body.phone_numbers = [
								{ name: 'Work', number: updateFields.phoneNumber, default_phone: true },
							];
						}

						const response = await clioApiRequest.call(this, 'PATCH', `/${endpoint}/${contactId}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
					}
				}

				// ---------------------------------------------------------------
				//                          Matter
				// ---------------------------------------------------------------
				else if (resource === 'matter') {
					if (operation === 'create') {
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
						const body: IDataObject = {
							description: this.getNodeParameter('description', i) as string,
							status: this.getNodeParameter('status', i) as string,
						};

						if (additionalFields.clientId) body.client = { id: Number(additionalFields.clientId) };
						if (additionalFields.responsibleAttorneyId) body.responsible_attorney = { id: Number(additionalFields.responsibleAttorneyId) };
						if (additionalFields.openDate) body.open_date = additionalFields.openDate;
						if (additionalFields.closeDate) body.close_date = additionalFields.closeDate;
						if (additionalFields.practiceArea) body.practice_area = { name: additionalFields.practiceArea };

						const response = await clioApiRequest.call(this, 'POST', `/${endpoint}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const matterId = this.getNodeParameter('matterId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/${endpoint}/${matterId}`);
					} else if (operation === 'get') {
						const matterId = this.getNodeParameter('matterId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${matterId}`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = { fields };

						if (filters.query) query.query = filters.query;
						if (filters.status) query.status = filters.status;
						if (filters.clientId) query.client_id = filters.clientId;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(this, 'GET', `/${endpoint}`, {}, query);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(this, 'GET', `/${endpoint}`, {}, query);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const matterId = this.getNodeParameter('matterId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.description) body.description = updateFields.description;
						if (updateFields.status) body.status = updateFields.status;
						if (updateFields.clientId) body.client = { id: Number(updateFields.clientId) };

						const response = await clioApiRequest.call(this, 'PATCH', `/${endpoint}/${matterId}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
					}
				}

				// ---------------------------------------------------------------
				//                          Task
				// ---------------------------------------------------------------
				else if (resource === 'task') {
					if (operation === 'create') {
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
						const body: IDataObject = {
							name: this.getNodeParameter('name', i) as string,
						};

						if (additionalFields.description) body.description = additionalFields.description;
						if (additionalFields.priority) body.priority = additionalFields.priority;
						if (additionalFields.status) body.status = additionalFields.status;
						if (additionalFields.dueAt) body.due_at = additionalFields.dueAt;
						if (additionalFields.assigneeId) body.assignee = { id: Number(additionalFields.assigneeId) };
						if (additionalFields.matterId) body.matter = { id: Number(additionalFields.matterId) };

						const response = await clioApiRequest.call(this, 'POST', `/${endpoint}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const taskId = this.getNodeParameter('taskId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/${endpoint}/${taskId}`);
					} else if (operation === 'get') {
						const taskId = this.getNodeParameter('taskId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${taskId}`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = { fields };

						if (filters.assigneeId) query.assignee_id = filters.assigneeId;
						if (filters.matterId) query.matter_id = filters.matterId;
						if (filters.status) query.status = filters.status;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(this, 'GET', `/${endpoint}`, {}, query);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(this, 'GET', `/${endpoint}`, {}, query);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const taskId = this.getNodeParameter('taskId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.name) body.name = updateFields.name;
						if (updateFields.description) body.description = updateFields.description;
						if (updateFields.priority) body.priority = updateFields.priority;
						if (updateFields.status) body.status = updateFields.status;
						if (updateFields.dueAt) body.due_at = updateFields.dueAt;
						if (updateFields.assigneeId) body.assignee = { id: Number(updateFields.assigneeId) };

						const response = await clioApiRequest.call(this, 'PATCH', `/${endpoint}/${taskId}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
					}
				}

				// ---------------------------------------------------------------
				//                          Activity
				// ---------------------------------------------------------------
				else if (resource === 'activity') {
					if (operation === 'create') {
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
						const body: IDataObject = {
							type: this.getNodeParameter('type', i) as string,
							date: this.getNodeParameter('date', i) as string,
						};

						if (additionalFields.note) body.note = additionalFields.note;
						if (additionalFields.quantity) body.quantity = additionalFields.quantity;
						if (additionalFields.price) body.price = additionalFields.price;
						if (additionalFields.userId) body.user = { id: Number(additionalFields.userId) };
						if (additionalFields.matterId) body.matter = { id: Number(additionalFields.matterId) };

						const response = await clioApiRequest.call(this, 'POST', `/${endpoint}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const activityId = this.getNodeParameter('activityId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/${endpoint}/${activityId}`);
					} else if (operation === 'get') {
						const activityId = this.getNodeParameter('activityId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${activityId}`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = { fields };

						if (filters.matterId) query.matter_id = filters.matterId;
						if (filters.userId) query.user_id = filters.userId;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(this, 'GET', `/${endpoint}`, {}, query);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(this, 'GET', `/${endpoint}`, {}, query);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const activityId = this.getNodeParameter('activityId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.date) body.date = updateFields.date;
						if (updateFields.note) body.note = updateFields.note;
						if (updateFields.quantity) body.quantity = updateFields.quantity;
						if (updateFields.price) body.price = updateFields.price;

						const response = await clioApiRequest.call(this, 'PATCH', `/${endpoint}/${activityId}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
					}
				}

				// ---------------------------------------------------------------
				//                       Calendar Entry
				// ---------------------------------------------------------------
				else if (resource === 'calendarEntry') {
					if (operation === 'create') {
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
						const body: IDataObject = {
							summary: this.getNodeParameter('summary', i) as string,
							start_at: this.getNodeParameter('startAt', i) as string,
							end_at: this.getNodeParameter('endAt', i) as string,
						};

						if (additionalFields.allDay) body.all_day = additionalFields.allDay;
						if (additionalFields.description) body.description = additionalFields.description;
						if (additionalFields.location) body.location = additionalFields.location;
						if (additionalFields.matterId) body.matter = { id: Number(additionalFields.matterId) };

						const response = await clioApiRequest.call(this, 'POST', `/${endpoint}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const calendarEntryId = this.getNodeParameter('calendarEntryId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/${endpoint}/${calendarEntryId}`);
					} else if (operation === 'get') {
						const calendarEntryId = this.getNodeParameter('calendarEntryId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${calendarEntryId}`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = { fields };

						if (filters.matterId) query.matter_id = filters.matterId;
						if (filters.query) query.query = filters.query;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(this, 'GET', `/${endpoint}`, {}, query);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(this, 'GET', `/${endpoint}`, {}, query);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const calendarEntryId = this.getNodeParameter('calendarEntryId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.summary) body.summary = updateFields.summary;
						if (updateFields.description) body.description = updateFields.description;
						if (updateFields.startAt) body.start_at = updateFields.startAt;
						if (updateFields.endAt) body.end_at = updateFields.endAt;
						if (updateFields.location) body.location = updateFields.location;

						const response = await clioApiRequest.call(this, 'PATCH', `/${endpoint}/${calendarEntryId}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
					}
				}

				// ---------------------------------------------------------------
				//                          Note
				// ---------------------------------------------------------------
				else if (resource === 'note') {
					if (operation === 'create') {
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
						const body: IDataObject = {
							subject: this.getNodeParameter('subject', i) as string,
							detail: this.getNodeParameter('detail', i) as string,
						};

						if (additionalFields.date) body.date = additionalFields.date;
						if (additionalFields.matterId) {
							body.regarding = { id: Number(additionalFields.matterId), type: 'Matter' };
						} else if (additionalFields.contactId) {
							body.regarding = { id: Number(additionalFields.contactId), type: 'Contact' };
						}

						const response = await clioApiRequest.call(this, 'POST', `/${endpoint}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const noteId = this.getNodeParameter('noteId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/${endpoint}/${noteId}`);
					} else if (operation === 'get') {
						const noteId = this.getNodeParameter('noteId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${noteId}`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const query: IDataObject = { fields };

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(this, 'GET', `/${endpoint}`, {}, query);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(this, 'GET', `/${endpoint}`, {}, query);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const noteId = this.getNodeParameter('noteId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.subject) body.subject = updateFields.subject;
						if (updateFields.detail) body.detail = updateFields.detail;

						const response = await clioApiRequest.call(this, 'PATCH', `/${endpoint}/${noteId}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
					}
				}

				// ---------------------------------------------------------------
				//                          Bill
				// ---------------------------------------------------------------
				else if (resource === 'bill') {
					if (operation === 'get') {
						const billId = this.getNodeParameter('billId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${billId}`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = { fields };

						if (filters.matterId) query.matter_id = filters.matterId;
						if (filters.clientId) query.client_id = filters.clientId;
						if (filters.state) query.state = filters.state;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(this, 'GET', `/${endpoint}`, {}, query);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(this, 'GET', `/${endpoint}`, {}, query);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const billId = this.getNodeParameter('billId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.dueDate) body.due_date = updateFields.dueDate;
						if (updateFields.notes) body.notes = updateFields.notes;

						const response = await clioApiRequest.call(this, 'PATCH', `/${endpoint}/${billId}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
					}
				}

				// ---------------------------------------------------------------
				//                          Document
				// ---------------------------------------------------------------
				else if (resource === 'document') {
					if (operation === 'create') {
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
						const body: IDataObject = {
							name: this.getNodeParameter('name', i) as string,
						};

						if (additionalFields.contentType) body.content_type = additionalFields.contentType;
						if (additionalFields.matterId) body.matter = { id: Number(additionalFields.matterId) };
						if (additionalFields.folderId) body.parent = { id: Number(additionalFields.folderId), type: 'Folder' };

						const response = await clioApiRequest.call(this, 'POST', `/${endpoint}`, { data: body }, {
							fields: 'id,etag,name,content_type,latest_document_version{id,uuid,put_url,put_headers,content_type,filename}',
						});
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const documentId = this.getNodeParameter('documentId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/${endpoint}/${documentId}`);
					} else if (operation === 'download') {
						const documentId = this.getNodeParameter('documentId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${documentId}/download`, {}, {});
						responseData = response as IDataObject;
					} else if (operation === 'get') {
						const documentId = this.getNodeParameter('documentId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${documentId}`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = { fields };

						if (filters.matterId) query.matter_id = filters.matterId;
						if (filters.query) query.query = filters.query;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(this, 'GET', `/${endpoint}`, {}, query);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(this, 'GET', `/${endpoint}`, {}, query);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const documentId = this.getNodeParameter('documentId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.name) body.name = updateFields.name;
						if (updateFields.folderId) body.parent = { id: Number(updateFields.folderId), type: 'Folder' };

						const response = await clioApiRequest.call(this, 'PATCH', `/${endpoint}/${documentId}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
					}
				}

				// ---------------------------------------------------------------
				//                          Folder
				// ---------------------------------------------------------------
				else if (resource === 'folder') {
					if (operation === 'create') {
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
						const body: IDataObject = {
							name: this.getNodeParameter('name', i) as string,
						};

						if (additionalFields.matterId) body.matter = { id: Number(additionalFields.matterId) };
						if (additionalFields.parentId) body.parent = { id: Number(additionalFields.parentId), type: 'Folder' };

						const response = await clioApiRequest.call(this, 'POST', `/${endpoint}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const folderId = this.getNodeParameter('folderId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/${endpoint}/${folderId}`);
					} else if (operation === 'get') {
						const folderId = this.getNodeParameter('folderId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${folderId}`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = { fields };

						if (filters.matterId) query.matter_id = filters.matterId;
						if (filters.parentId) query.parent_id = filters.parentId;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(this, 'GET', `/${endpoint}`, {}, query);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(this, 'GET', `/${endpoint}`, {}, query);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const folderId = this.getNodeParameter('folderId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.name) body.name = updateFields.name;
						if (updateFields.parentId) body.parent = { id: Number(updateFields.parentId), type: 'Folder' };

						const response = await clioApiRequest.call(this, 'PATCH', `/${endpoint}/${folderId}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
					}
				}

				// ---------------------------------------------------------------
				//                       Communication
				// ---------------------------------------------------------------
				else if (resource === 'communication') {
					if (operation === 'create') {
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
						const body: IDataObject = {
							subject: this.getNodeParameter('subject', i) as string,
							type: this.getNodeParameter('type', i) as string,
						};

						if (additionalFields.body) body.body = additionalFields.body;
						if (additionalFields.date) body.date = additionalFields.date;
						if (additionalFields.receivedAt) body.received_at = additionalFields.receivedAt;
						if (additionalFields.matterId) body.matter = { id: Number(additionalFields.matterId) };

						const response = await clioApiRequest.call(this, 'POST', `/${endpoint}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const communicationId = this.getNodeParameter('communicationId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/${endpoint}/${communicationId}`);
					} else if (operation === 'get') {
						const communicationId = this.getNodeParameter('communicationId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${communicationId}`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = { fields };

						if (filters.matterId) query.matter_id = filters.matterId;
						if (filters.type) query.type = filters.type;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(this, 'GET', `/${endpoint}`, {}, query);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(this, 'GET', `/${endpoint}`, {}, query);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const communicationId = this.getNodeParameter('communicationId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.subject) body.subject = updateFields.subject;
						if (updateFields.body) body.body = updateFields.body;

						const response = await clioApiRequest.call(this, 'PATCH', `/${endpoint}/${communicationId}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
					}
				}

				// ---------------------------------------------------------------
				//                          User
				// ---------------------------------------------------------------
				else if (resource === 'user') {
					if (operation === 'get') {
						const userId = this.getNodeParameter('userId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${userId}`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getCurrent') {
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/who_am_i`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = { fields };

						if (filters.enabled !== undefined) query.enabled = filters.enabled;
						if (filters.query) query.query = filters.query;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(this, 'GET', `/${endpoint}`, {}, query);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(this, 'GET', `/${endpoint}`, {}, query);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
					}
				}

				// ---------------------------------------------------------------
				//                       Relationship
				// ---------------------------------------------------------------
				else if (resource === 'relationship') {
					if (operation === 'create') {
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
						const body: IDataObject = {
							contact: { id: Number(this.getNodeParameter('contactId', i) as string) },
							matter: { id: Number(this.getNodeParameter('matterId', i) as string) },
						};

						if (additionalFields.description) body.description = additionalFields.description;

						const response = await clioApiRequest.call(this, 'POST', `/${endpoint}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const relationshipId = this.getNodeParameter('relationshipId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/${endpoint}/${relationshipId}`);
					} else if (operation === 'get') {
						const relationshipId = this.getNodeParameter('relationshipId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${relationshipId}`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = { fields };

						if (filters.contactId) query.contact_id = filters.contactId;
						if (filters.matterId) query.matter_id = filters.matterId;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(this, 'GET', `/${endpoint}`, {}, query);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(this, 'GET', `/${endpoint}`, {}, query);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const relationshipId = this.getNodeParameter('relationshipId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.description) body.description = updateFields.description;

						const response = await clioApiRequest.call(this, 'PATCH', `/${endpoint}/${relationshipId}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
					}
				}

				// ---------------------------------------------------------------
				//                       Custom Field
				// ---------------------------------------------------------------
				else if (resource === 'customField') {
					if (operation === 'create') {
						const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
						const body: IDataObject = {
							name: this.getNodeParameter('name', i) as string,
							parent_type: this.getNodeParameter('parentType', i) as string,
							field_type: this.getNodeParameter('fieldType', i) as string,
						};

						if (additionalFields.displayed !== undefined) body.displayed = additionalFields.displayed;
						if (additionalFields.required !== undefined) body.required = additionalFields.required;

						const response = await clioApiRequest.call(this, 'POST', `/${endpoint}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const customFieldId = this.getNodeParameter('customFieldId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/${endpoint}/${customFieldId}`);
					} else if (operation === 'get') {
						const customFieldId = this.getNodeParameter('customFieldId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/${endpoint}/${customFieldId}`, {}, { fields });
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = { fields };

						if (filters.parentType) query.parent_type = filters.parentType;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(this, 'GET', `/${endpoint}`, {}, query);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(this, 'GET', `/${endpoint}`, {}, query);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const customFieldId = this.getNodeParameter('customFieldId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.name) body.name = updateFields.name;
						if (updateFields.displayed !== undefined) body.displayed = updateFields.displayed;
						if (updateFields.required !== undefined) body.required = updateFields.required;

						const response = await clioApiRequest.call(this, 'PATCH', `/${endpoint}/${customFieldId}`, { data: body }, { fields });
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: i });
					}
				} else {
					throw new NodeOperationError(this.getNode(), `Unsupported resource: ${resource}`, { itemIndex: i });
				}

				// Normalize output
				if (Array.isArray(responseData)) {
					returnData.push(
						...responseData.map((item) => ({
							json: item,
							pairedItem: { item: i },
						})),
					);
				} else if (responseData) {
					returnData.push({
						json: responseData,
						pairedItem: { item: i },
					});
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}
