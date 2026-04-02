import type {
	IExecuteFunctions,
	IDataObject,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import { clioApiRequest, clioApiRequestAllItems } from './GenericFunctions';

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
					{ name: 'Contact', value: 'contact' },
					{ name: 'Matter', value: 'matter' },
					{ name: 'Note', value: 'note' },
					{ name: 'Task', value: 'task' },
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
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;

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
						if (additionalFields.title) {
							body.title = additionalFields.title;
						}

						const response = await clioApiRequest.call(this, 'POST', '/contacts', {
							data: body,
						});
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const contactId = this.getNodeParameter('contactId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/contacts/${contactId}`);
					} else if (operation === 'get') {
						const contactId = this.getNodeParameter('contactId', i) as string;
						const response = await clioApiRequest.call(
							this,
							'GET',
							`/contacts/${contactId}`,
						);
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = {};

						if (filters.query) query.query = filters.query;
						if (filters.type) query.type = filters.type;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(
								this,
								'GET',
								'/contacts',
								{},
								query,
							);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(
								this,
								'GET',
								'/contacts',
								{},
								query,
							);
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

						const response = await clioApiRequest.call(
							this,
							'PATCH',
							`/contacts/${contactId}`,
							{ data: body },
						);
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(
							this.getNode(),
							`The operation "${operation}" is not supported for contact`,
							{ itemIndex: i },
						);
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

						if (additionalFields.clientId) {
							body.client = { id: Number(additionalFields.clientId) };
						}
						if (additionalFields.responsibleAttorneyId) {
							body.responsible_attorney = {
								id: Number(additionalFields.responsibleAttorneyId),
							};
						}
						if (additionalFields.openDate) body.open_date = additionalFields.openDate;
						if (additionalFields.closeDate) body.close_date = additionalFields.closeDate;
						if (additionalFields.practiceArea) {
							body.practice_area = { name: additionalFields.practiceArea };
						}

						const response = await clioApiRequest.call(this, 'POST', '/matters', {
							data: body,
						});
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const matterId = this.getNodeParameter('matterId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/matters/${matterId}`);
					} else if (operation === 'get') {
						const matterId = this.getNodeParameter('matterId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/matters/${matterId}`);
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = {};

						if (filters.query) query.query = filters.query;
						if (filters.status) query.status = filters.status;
						if (filters.clientId) query.client_id = filters.clientId;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(
								this,
								'GET',
								'/matters',
								{},
								query,
							);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(
								this,
								'GET',
								'/matters',
								{},
								query,
							);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const matterId = this.getNodeParameter('matterId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.description) body.description = updateFields.description;
						if (updateFields.status) body.status = updateFields.status;
						if (updateFields.clientId) {
							body.client = { id: Number(updateFields.clientId) };
						}

						const response = await clioApiRequest.call(
							this,
							'PATCH',
							`/matters/${matterId}`,
							{ data: body },
						);
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(
							this.getNode(),
							`The operation "${operation}" is not supported for matter`,
							{ itemIndex: i },
						);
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
						if (additionalFields.assigneeId) {
							body.assignee = { id: Number(additionalFields.assigneeId) };
						}
						if (additionalFields.matterId) {
							body.matter = { id: Number(additionalFields.matterId) };
						}

						const response = await clioApiRequest.call(this, 'POST', '/tasks', {
							data: body,
						});
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const taskId = this.getNodeParameter('taskId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/tasks/${taskId}`);
					} else if (operation === 'get') {
						const taskId = this.getNodeParameter('taskId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/tasks/${taskId}`);
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = {};

						if (filters.assigneeId) query.assignee_id = filters.assigneeId;
						if (filters.matterId) query.matter_id = filters.matterId;
						if (filters.status) query.status = filters.status;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(
								this,
								'GET',
								'/tasks',
								{},
								query,
							);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(
								this,
								'GET',
								'/tasks',
								{},
								query,
							);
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
						if (updateFields.assigneeId) {
							body.assignee = { id: Number(updateFields.assigneeId) };
						}

						const response = await clioApiRequest.call(this, 'PATCH', `/tasks/${taskId}`, {
							data: body,
						});
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(
							this.getNode(),
							`The operation "${operation}" is not supported for task`,
							{ itemIndex: i },
						);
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
						if (additionalFields.userId) {
							body.user = { id: Number(additionalFields.userId) };
						}
						if (additionalFields.matterId) {
							body.matter = { id: Number(additionalFields.matterId) };
						}

						const response = await clioApiRequest.call(this, 'POST', '/activities', {
							data: body,
						});
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const activityId = this.getNodeParameter('activityId', i) as string;
						responseData = await clioApiRequest.call(
							this,
							'DELETE',
							`/activities/${activityId}`,
						);
					} else if (operation === 'get') {
						const activityId = this.getNodeParameter('activityId', i) as string;
						const response = await clioApiRequest.call(
							this,
							'GET',
							`/activities/${activityId}`,
						);
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = {};

						if (filters.matterId) query.matter_id = filters.matterId;
						if (filters.userId) query.user_id = filters.userId;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(
								this,
								'GET',
								'/activities',
								{},
								query,
							);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(
								this,
								'GET',
								'/activities',
								{},
								query,
							);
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

						const response = await clioApiRequest.call(
							this,
							'PATCH',
							`/activities/${activityId}`,
							{ data: body },
						);
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(
							this.getNode(),
							`The operation "${operation}" is not supported for activity`,
							{ itemIndex: i },
						);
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
						if (additionalFields.matterId) {
							body.matter = { id: Number(additionalFields.matterId) };
						}

						const response = await clioApiRequest.call(
							this,
							'POST',
							'/calendar_entries',
							{ data: body },
						);
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const calendarEntryId = this.getNodeParameter('calendarEntryId', i) as string;
						responseData = await clioApiRequest.call(
							this,
							'DELETE',
							`/calendar_entries/${calendarEntryId}`,
						);
					} else if (operation === 'get') {
						const calendarEntryId = this.getNodeParameter('calendarEntryId', i) as string;
						const response = await clioApiRequest.call(
							this,
							'GET',
							`/calendar_entries/${calendarEntryId}`,
						);
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = {};

						if (filters.matterId) query.matter_id = filters.matterId;
						if (filters.query) query.query = filters.query;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(
								this,
								'GET',
								'/calendar_entries',
								{},
								query,
							);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(
								this,
								'GET',
								'/calendar_entries',
								{},
								query,
							);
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

						const response = await clioApiRequest.call(
							this,
							'PATCH',
							`/calendar_entries/${calendarEntryId}`,
							{ data: body },
						);
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(
							this.getNode(),
							`The operation "${operation}" is not supported for calendarEntry`,
							{ itemIndex: i },
						);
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
							body.regarding = {
								id: Number(additionalFields.contactId),
								type: 'Contact',
							};
						}

						const response = await clioApiRequest.call(this, 'POST', '/notes', {
							data: body,
						});
						responseData = response.data as IDataObject;
					} else if (operation === 'delete') {
						const noteId = this.getNodeParameter('noteId', i) as string;
						responseData = await clioApiRequest.call(this, 'DELETE', `/notes/${noteId}`);
					} else if (operation === 'get') {
						const noteId = this.getNodeParameter('noteId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/notes/${noteId}`);
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const query: IDataObject = {};

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(
								this,
								'GET',
								'/notes',
								{},
								query,
							);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(
								this,
								'GET',
								'/notes',
								{},
								query,
							);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const noteId = this.getNodeParameter('noteId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.subject) body.subject = updateFields.subject;
						if (updateFields.detail) body.detail = updateFields.detail;

						const response = await clioApiRequest.call(
							this,
							'PATCH',
							`/notes/${noteId}`,
							{ data: body },
						);
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(
							this.getNode(),
							`The operation "${operation}" is not supported for note`,
							{ itemIndex: i },
						);
					}
				}

				// ---------------------------------------------------------------
				//                          Bill
				// ---------------------------------------------------------------
				else if (resource === 'bill') {
					if (operation === 'get') {
						const billId = this.getNodeParameter('billId', i) as string;
						const response = await clioApiRequest.call(this, 'GET', `/bills/${billId}`);
						responseData = response.data as IDataObject;
					} else if (operation === 'getAll') {
						const returnAll = this.getNodeParameter('returnAll', i) as boolean;
						const filters = this.getNodeParameter('filters', i) as IDataObject;
						const query: IDataObject = {};

						if (filters.matterId) query.matter_id = filters.matterId;
						if (filters.clientId) query.client_id = filters.clientId;
						if (filters.state) query.state = filters.state;

						if (returnAll) {
							responseData = await clioApiRequestAllItems.call(
								this,
								'GET',
								'/bills',
								{},
								query,
							);
						} else {
							query.limit = this.getNodeParameter('limit', i) as number;
							const response = await clioApiRequest.call(
								this,
								'GET',
								'/bills',
								{},
								query,
							);
							responseData = (response.data as IDataObject[]) || [];
						}
					} else if (operation === 'update') {
						const billId = this.getNodeParameter('billId', i) as string;
						const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;
						const body: IDataObject = {};

						if (updateFields.dueDate) body.due_date = updateFields.dueDate;
						if (updateFields.notes) body.notes = updateFields.notes;

						const response = await clioApiRequest.call(
							this,
							'PATCH',
							`/bills/${billId}`,
							{ data: body },
						);
						responseData = response.data as IDataObject;
					} else {
						throw new NodeOperationError(
							this.getNode(),
							`The operation "${operation}" is not supported for bill`,
							{ itemIndex: i },
						);
					}
				} else {
					throw new NodeOperationError(
						this.getNode(),
						`The resource "${resource}" is not supported`,
						{ itemIndex: i },
					);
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
