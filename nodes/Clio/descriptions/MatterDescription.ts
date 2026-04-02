import type { INodeProperties } from 'n8n-workflow';

export const matterOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['matter'],
			},
		},
		options: [
			{ name: 'Create', value: 'create', action: 'Create a matter', description: 'Create a new matter' },
			{ name: 'Delete', value: 'delete', action: 'Delete a matter', description: 'Delete a matter' },
			{ name: 'Get', value: 'get', action: 'Get a matter', description: 'Get a matter by ID' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many matters', description: 'Get many matters' },
			{ name: 'Update', value: 'update', action: 'Update a matter', description: 'Update a matter' },
		],
		default: 'getAll',
	},
];

export const matterFields: INodeProperties[] = [
	// ----------------------------------
	//         matter: create
	// ----------------------------------
	{
		displayName: 'Description',
		name: 'description',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['matter'],
				operation: ['create'],
			},
		},
		description: 'The matter description / name',
	},
	{
		displayName: 'Status',
		name: 'status',
		type: 'options',
		options: [
			{ name: 'Open', value: 'open' },
			{ name: 'Pending', value: 'pending' },
			{ name: 'Closed', value: 'closed' },
		],
		default: 'open',
		displayOptions: {
			show: {
				resource: ['matter'],
				operation: ['create'],
			},
		},
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['matter'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'Client ID',
				name: 'clientId',
				type: 'string',
				default: '',
				description: 'The ID of the client contact for this matter',
			},
			{
				displayName: 'Close Date',
				name: 'closeDate',
				type: 'dateTime',
				default: '',
			},
			{
				displayName: 'Open Date',
				name: 'openDate',
				type: 'dateTime',
				default: '',
			},
			{
				displayName: 'Practice Area',
				name: 'practiceArea',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Responsible Attorney ID',
				name: 'responsibleAttorneyId',
				type: 'string',
				default: '',
			},
		],
	},

	// ----------------------------------
	//         matter: get / delete / update
	// ----------------------------------
	{
		displayName: 'Matter ID',
		name: 'matterId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['matter'],
				operation: ['get', 'delete', 'update'],
			},
		},
	},

	// ----------------------------------
	//         matter: getAll
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['matter'],
				operation: ['getAll'],
			},
		},
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: {
			minValue: 1,
			maxValue: 200,
		},
		default: 50,
		displayOptions: {
			show: {
				resource: ['matter'],
				operation: ['getAll'],
				returnAll: [false],
			},
		},
		description: 'Max number of results to return',
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: {
				resource: ['matter'],
				operation: ['getAll'],
			},
		},
		options: [
			{
				displayName: 'Client ID',
				name: 'clientId',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Query',
				name: 'query',
				type: 'string',
				default: '',
				description: 'Search matters by description',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Open', value: 'open' },
					{ name: 'Pending', value: 'pending' },
					{ name: 'Closed', value: 'closed' },
				],
				default: 'open',
			},
		],
	},

	// ----------------------------------
	//         matter: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['matter'],
				operation: ['update'],
			},
		},
		options: [
			{
				displayName: 'Client ID',
				name: 'clientId',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Open', value: 'open' },
					{ name: 'Pending', value: 'pending' },
					{ name: 'Closed', value: 'closed' },
				],
				default: 'open',
			},
		],
	},
];
