import type { INodeProperties } from 'n8n-workflow';

export const billOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['bill'],
			},
		},
		options: [
			{ name: 'Get', value: 'get', action: 'Get a bill', description: 'Get a bill by ID' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many bills', description: 'Get many bills' },
			{ name: 'Update', value: 'update', action: 'Update a bill', description: 'Update a bill' },
		],
		default: 'getAll',
	},
];

export const billFields: INodeProperties[] = [
	// ----------------------------------
	//         bill: get / update
	// ----------------------------------
	{
		displayName: 'Bill ID',
		name: 'billId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['bill'],
				operation: ['get', 'update'],
			},
		},
	},

	// ----------------------------------
	//         bill: getAll
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['bill'],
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
				resource: ['bill'],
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
				resource: ['bill'],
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
				displayName: 'Matter ID',
				name: 'matterId',
				type: 'string',
				default: '',
			},
			{
				displayName: 'State',
				name: 'state',
				type: 'options',
				options: [
					{ name: 'Draft', value: 'draft' },
					{ name: 'Awaiting Approval', value: 'awaiting_approval' },
					{ name: 'Awaiting Payment', value: 'awaiting_payment' },
					{ name: 'Paid', value: 'paid' },
					{ name: 'Void', value: 'void' },
				],
				default: 'draft',
			},
		],
	},

	// ----------------------------------
	//         bill: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['bill'],
				operation: ['update'],
			},
		},
		options: [
			{
				displayName: 'Due Date',
				name: 'dueDate',
				type: 'dateTime',
				default: '',
			},
			{
				displayName: 'Notes',
				name: 'notes',
				type: 'string',
				default: '',
			},
		],
	},
];
