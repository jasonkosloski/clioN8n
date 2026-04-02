import type { INodeProperties } from 'n8n-workflow';

export const communicationOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['communication'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a communication', description: 'Log a communication (email, call, letter)' },
			{ name: 'Delete', value: 'delete', action: 'Delete a communication', description: 'Delete a communication' },
			{ name: 'Get', value: 'get', action: 'Get a communication', description: 'Get a communication by ID' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many communications', description: 'Get many communications' },
			{ name: 'Update', value: 'update', action: 'Update a communication', description: 'Update a communication' },
		],
		default: 'getAll',
	},
];

export const communicationFields: INodeProperties[] = [
	// ----------------------------------
	//         communication: create
	// ----------------------------------
	{
		displayName: 'Subject',
		name: 'subject',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { resource: ['communication'], operation: ['create'] } },
	},
	{
		displayName: 'Type',
		name: 'type',
		type: 'options',
		options: [
			{ name: 'Email', value: 'EmailCommunication' },
			{ name: 'Phone', value: 'PhoneCommunication' },
			{ name: 'Letter', value: 'LetterCommunication' },
		],
		required: true,
		default: 'EmailCommunication',
		displayOptions: { show: { resource: ['communication'], operation: ['create'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['communication'], operation: ['create'] } },
		options: [
			{
				displayName: 'Body',
				name: 'body',
				type: 'string',
				typeOptions: { rows: 4 },
				default: '',
			},
			{
				displayName: 'Date',
				name: 'date',
				type: 'dateTime',
				default: '',
			},
			{
				displayName: 'Matter ID',
				name: 'matterId',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Received At',
				name: 'receivedAt',
				type: 'dateTime',
				default: '',
			},
		],
	},

	// ----------------------------------
	//         communication: get / delete / update
	// ----------------------------------
	{
		displayName: 'Communication ID',
		name: 'communicationId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { resource: ['communication'], operation: ['get', 'delete', 'update'] } },
	},

	// ----------------------------------
	//         communication: getAll
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: { show: { resource: ['communication'], operation: ['getAll'] } },
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 200 },
		default: 50,
		displayOptions: { show: { resource: ['communication'], operation: ['getAll'], returnAll: [false] } },
		description: 'Max number of results to return',
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['communication'], operation: ['getAll'] } },
		options: [
			{
				displayName: 'Matter ID',
				name: 'matterId',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Type',
				name: 'type',
				type: 'options',
				options: [
					{ name: 'Email', value: 'EmailCommunication' },
					{ name: 'Phone', value: 'PhoneCommunication' },
					{ name: 'Letter', value: 'LetterCommunication' },
				],
				default: 'EmailCommunication',
			},
		],
	},

	// ----------------------------------
	//         communication: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['communication'], operation: ['update'] } },
		options: [
			{
				displayName: 'Body',
				name: 'body',
				type: 'string',
				typeOptions: { rows: 4 },
				default: '',
			},
			{
				displayName: 'Subject',
				name: 'subject',
				type: 'string',
				default: '',
			},
		],
	},
];
