import type { INodeProperties } from 'n8n-workflow';

export const taskOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['task'],
			},
		},
		options: [
			{ name: 'Create', value: 'create', action: 'Create a task', description: 'Create a new task' },
			{ name: 'Delete', value: 'delete', action: 'Delete a task', description: 'Delete a task' },
			{ name: 'Get', value: 'get', action: 'Get a task', description: 'Get a task by ID' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many tasks', description: 'Get many tasks' },
			{ name: 'Update', value: 'update', action: 'Update a task', description: 'Update a task' },
		],
		default: 'getAll',
	},
];

export const taskFields: INodeProperties[] = [
	// ----------------------------------
	//         task: create
	// ----------------------------------
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['task'],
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
				resource: ['task'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'Assignee ID',
				name: 'assigneeId',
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
				displayName: 'Due Date',
				name: 'dueAt',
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
				displayName: 'Priority',
				name: 'priority',
				type: 'options',
				options: [
					{ name: 'High', value: 'High' },
					{ name: 'Normal', value: 'Normal' },
					{ name: 'Low', value: 'Low' },
				],
				default: 'Normal',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Complete', value: 'complete' },
					{ name: 'In Progress', value: 'in_progress' },
					{ name: 'In Review', value: 'in_review' },
					{ name: 'Pending', value: 'pending' },
				],
				default: 'pending',
			},
		],
	},

	// ----------------------------------
	//         task: get / delete / update
	// ----------------------------------
	{
		displayName: 'Task ID',
		name: 'taskId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['task'],
				operation: ['get', 'delete', 'update'],
			},
		},
	},

	// ----------------------------------
	//         task: getAll
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['task'],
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
				resource: ['task'],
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
				resource: ['task'],
				operation: ['getAll'],
			},
		},
		options: [
			{
				displayName: 'Assignee ID',
				name: 'assigneeId',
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
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Complete', value: 'complete' },
					{ name: 'In Progress', value: 'in_progress' },
					{ name: 'In Review', value: 'in_review' },
					{ name: 'Pending', value: 'pending' },
				],
				default: 'pending',
			},
		],
	},

	// ----------------------------------
	//         task: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['task'],
				operation: ['update'],
			},
		},
		options: [
			{
				displayName: 'Assignee ID',
				name: 'assigneeId',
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
				displayName: 'Due Date',
				name: 'dueAt',
				type: 'dateTime',
				default: '',
			},
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Priority',
				name: 'priority',
				type: 'options',
				options: [
					{ name: 'High', value: 'High' },
					{ name: 'Normal', value: 'Normal' },
					{ name: 'Low', value: 'Low' },
				],
				default: 'Normal',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Complete', value: 'complete' },
					{ name: 'In Progress', value: 'in_progress' },
					{ name: 'In Review', value: 'in_review' },
					{ name: 'Pending', value: 'pending' },
				],
				default: 'pending',
			},
		],
	},
];
