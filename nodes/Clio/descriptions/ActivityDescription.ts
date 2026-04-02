import type { INodeProperties } from 'n8n-workflow';

export const activityOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['activity'],
			},
		},
		options: [
			{ name: 'Create', value: 'create', action: 'Create an activity', description: 'Create a new time entry or expense' },
			{ name: 'Delete', value: 'delete', action: 'Delete an activity', description: 'Delete an activity' },
			{ name: 'Get', value: 'get', action: 'Get an activity', description: 'Get an activity by ID' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many activities', description: 'Get many activities' },
			{ name: 'Update', value: 'update', action: 'Update an activity', description: 'Update an activity' },
		],
		default: 'getAll',
	},
];

export const activityFields: INodeProperties[] = [
	// ----------------------------------
	//         activity: create
	// ----------------------------------
	{
		displayName: 'Type',
		name: 'type',
		type: 'options',
		options: [
			{ name: 'Time Entry', value: 'TimeEntry' },
			{ name: 'Expense Entry', value: 'ExpenseEntry' },
		],
		required: true,
		default: 'TimeEntry',
		displayOptions: {
			show: {
				resource: ['activity'],
				operation: ['create'],
			},
		},
	},
	{
		displayName: 'Date',
		name: 'date',
		type: 'dateTime',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['activity'],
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
				resource: ['activity'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'Matter ID',
				name: 'matterId',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Note',
				name: 'note',
				type: 'string',
				default: '',
				description: 'Description of the activity',
			},
			{
				displayName: 'Price',
				name: 'price',
				type: 'number',
				default: 0,
			},
			{
				displayName: 'Quantity (Hours)',
				name: 'quantity',
				type: 'number',
				typeOptions: { numberPrecision: 2 },
				default: 0,
				description: 'Duration in hours for time entries',
			},
			{
				displayName: 'User ID',
				name: 'userId',
				type: 'string',
				default: '',
			},
		],
	},

	// ----------------------------------
	//         activity: get / delete / update
	// ----------------------------------
	{
		displayName: 'Activity ID',
		name: 'activityId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['activity'],
				operation: ['get', 'delete', 'update'],
			},
		},
	},

	// ----------------------------------
	//         activity: getAll
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['activity'],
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
				resource: ['activity'],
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
				resource: ['activity'],
				operation: ['getAll'],
			},
		},
		options: [
			{
				displayName: 'Matter ID',
				name: 'matterId',
				type: 'string',
				default: '',
			},
			{
				displayName: 'User ID',
				name: 'userId',
				type: 'string',
				default: '',
			},
		],
	},

	// ----------------------------------
	//         activity: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['activity'],
				operation: ['update'],
			},
		},
		options: [
			{
				displayName: 'Date',
				name: 'date',
				type: 'dateTime',
				default: '',
			},
			{
				displayName: 'Note',
				name: 'note',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Price',
				name: 'price',
				type: 'number',
				default: 0,
			},
			{
				displayName: 'Quantity (Hours)',
				name: 'quantity',
				type: 'number',
				typeOptions: { numberPrecision: 2 },
				default: 0,
			},
		],
	},
];
