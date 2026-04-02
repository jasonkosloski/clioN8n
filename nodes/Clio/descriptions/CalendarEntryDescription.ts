import type { INodeProperties } from 'n8n-workflow';

export const calendarEntryOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['calendarEntry'],
			},
		},
		options: [
			{ name: 'Create', value: 'create', action: 'Create a calendar entry', description: 'Create a new calendar entry' },
			{ name: 'Delete', value: 'delete', action: 'Delete a calendar entry', description: 'Delete a calendar entry' },
			{ name: 'Get', value: 'get', action: 'Get a calendar entry', description: 'Get a calendar entry by ID' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many calendar entries', description: 'Get many calendar entries' },
			{ name: 'Update', value: 'update', action: 'Update a calendar entry', description: 'Update a calendar entry' },
		],
		default: 'getAll',
	},
];

export const calendarEntryFields: INodeProperties[] = [
	// ----------------------------------
	//         calendarEntry: create
	// ----------------------------------
	{
		displayName: 'Summary',
		name: 'summary',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['calendarEntry'],
				operation: ['create'],
			},
		},
		description: 'Title of the calendar entry',
	},
	{
		displayName: 'Start At',
		name: 'startAt',
		type: 'dateTime',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['calendarEntry'],
				operation: ['create'],
			},
		},
	},
	{
		displayName: 'End At',
		name: 'endAt',
		type: 'dateTime',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['calendarEntry'],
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
				resource: ['calendarEntry'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'All Day',
				name: 'allDay',
				type: 'boolean',
				default: false,
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Location',
				name: 'location',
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
	//         calendarEntry: get / delete / update
	// ----------------------------------
	{
		displayName: 'Calendar Entry ID',
		name: 'calendarEntryId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['calendarEntry'],
				operation: ['get', 'delete', 'update'],
			},
		},
	},

	// ----------------------------------
	//         calendarEntry: getAll
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['calendarEntry'],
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
				resource: ['calendarEntry'],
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
				resource: ['calendarEntry'],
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
				displayName: 'Query',
				name: 'query',
				type: 'string',
				default: '',
			},
		],
	},

	// ----------------------------------
	//         calendarEntry: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['calendarEntry'],
				operation: ['update'],
			},
		},
		options: [
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: '',
			},
			{
				displayName: 'End At',
				name: 'endAt',
				type: 'dateTime',
				default: '',
			},
			{
				displayName: 'Location',
				name: 'location',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Start At',
				name: 'startAt',
				type: 'dateTime',
				default: '',
			},
			{
				displayName: 'Summary',
				name: 'summary',
				type: 'string',
				default: '',
			},
		],
	},
];
