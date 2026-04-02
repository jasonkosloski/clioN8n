import type { INodeProperties } from 'n8n-workflow';

export const relationshipOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['relationship'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a relationship', description: 'Link a contact to a matter' },
			{ name: 'Delete', value: 'delete', action: 'Delete a relationship', description: 'Remove a contact-matter link' },
			{ name: 'Get', value: 'get', action: 'Get a relationship', description: 'Get a relationship by ID' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many relationships', description: 'Get many relationships' },
			{ name: 'Update', value: 'update', action: 'Update a relationship', description: 'Update a relationship' },
		],
		default: 'getAll',
	},
];

export const relationshipFields: INodeProperties[] = [
	// ----------------------------------
	//         relationship: create
	// ----------------------------------
	{
		displayName: 'Contact ID',
		name: 'contactId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { resource: ['relationship'], operation: ['create'] } },
	},
	{
		displayName: 'Matter ID',
		name: 'matterId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { resource: ['relationship'], operation: ['create'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['relationship'], operation: ['create'] } },
		options: [
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: '',
				description: 'Role description (e.g., "Opposing Counsel", "Expert Witness")',
			},
		],
	},

	// ----------------------------------
	//         relationship: get / delete / update
	// ----------------------------------
	{
		displayName: 'Relationship ID',
		name: 'relationshipId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { resource: ['relationship'], operation: ['get', 'delete', 'update'] } },
	},

	// ----------------------------------
	//         relationship: getAll
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: { show: { resource: ['relationship'], operation: ['getAll'] } },
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 200 },
		default: 50,
		displayOptions: { show: { resource: ['relationship'], operation: ['getAll'], returnAll: [false] } },
		description: 'Max number of results to return',
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['relationship'], operation: ['getAll'] } },
		options: [
			{
				displayName: 'Contact ID',
				name: 'contactId',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Matter ID',
				name: 'matterId',
				type: 'string',
				default: '',
			},
		],
	},

	// ----------------------------------
	//         relationship: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['relationship'], operation: ['update'] } },
		options: [
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: '',
			},
		],
	},
];
