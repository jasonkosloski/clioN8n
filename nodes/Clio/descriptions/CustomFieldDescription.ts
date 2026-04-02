import type { INodeProperties } from 'n8n-workflow';

export const customFieldOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['customField'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a custom field', description: 'Create a new custom field definition' },
			{ name: 'Delete', value: 'delete', action: 'Delete a custom field', description: 'Delete a custom field' },
			{ name: 'Get', value: 'get', action: 'Get a custom field', description: 'Get a custom field by ID' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many custom fields', description: 'Get many custom fields' },
			{ name: 'Update', value: 'update', action: 'Update a custom field', description: 'Update a custom field' },
		],
		default: 'getAll',
	},
];

export const customFieldFields: INodeProperties[] = [
	// ----------------------------------
	//         customField: create
	// ----------------------------------
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { resource: ['customField'], operation: ['create'] } },
	},
	{
		displayName: 'Parent Type',
		name: 'parentType',
		type: 'options',
		options: [
			{ name: 'Contact', value: 'Contact' },
			{ name: 'Matter', value: 'Matter' },
		],
		required: true,
		default: 'Matter',
		displayOptions: { show: { resource: ['customField'], operation: ['create'] } },
		description: 'Which record type this custom field belongs to',
	},
	{
		displayName: 'Field Type',
		name: 'fieldType',
		type: 'options',
		options: [
			{ name: 'Checkbox', value: 'checkbox' },
			{ name: 'Contact', value: 'contact' },
			{ name: 'Currency', value: 'currency' },
			{ name: 'Date', value: 'date' },
			{ name: 'Email', value: 'email' },
			{ name: 'Matter', value: 'matter' },
			{ name: 'Numeric', value: 'numeric' },
			{ name: 'Picklist', value: 'picklist' },
			{ name: 'Text Area', value: 'text_area' },
			{ name: 'Text Line', value: 'text_line' },
			{ name: 'URL', value: 'url' },
		],
		required: true,
		default: 'text_line',
		displayOptions: { show: { resource: ['customField'], operation: ['create'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['customField'], operation: ['create'] } },
		options: [
			{
				displayName: 'Displayed',
				name: 'displayed',
				type: 'boolean',
				default: true,
			},
			{
				displayName: 'Required',
				name: 'required',
				type: 'boolean',
				default: false,
			},
		],
	},

	// ----------------------------------
	//         customField: get / delete / update
	// ----------------------------------
	{
		displayName: 'Custom Field ID',
		name: 'customFieldId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: { show: { resource: ['customField'], operation: ['get', 'delete', 'update'] } },
	},

	// ----------------------------------
	//         customField: getAll
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: { show: { resource: ['customField'], operation: ['getAll'] } },
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 200 },
		default: 50,
		displayOptions: { show: { resource: ['customField'], operation: ['getAll'], returnAll: [false] } },
		description: 'Max number of results to return',
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['customField'], operation: ['getAll'] } },
		options: [
			{
				displayName: 'Parent Type',
				name: 'parentType',
				type: 'options',
				options: [
					{ name: 'Contact', value: 'Contact' },
					{ name: 'Matter', value: 'Matter' },
				],
				default: 'Matter',
			},
		],
	},

	// ----------------------------------
	//         customField: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['customField'], operation: ['update'] } },
		options: [
			{
				displayName: 'Displayed',
				name: 'displayed',
				type: 'boolean',
				default: true,
			},
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Required',
				name: 'required',
				type: 'boolean',
				default: false,
			},
		],
	},
];
