import type {
	IHookFunctions,
	IWebhookFunctions,
	IDataObject,
	INodeType,
	INodeTypeDescription,
	IWebhookResponseData,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

import { clioApiRequest } from './GenericFunctions';

export class ClioTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Clio Trigger',
		name: 'clioTrigger',
		icon: 'file:clio.svg',
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["model"] + " " + ($parameter["events"] || "any event")}}',
		description: 'Triggers when events occur in Clio',
		defaults: {
			name: 'Clio Trigger',
		},
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'clioOAuth2Api',
				required: true,
			},
		],
		webhooks: [
			{
				name: 'default',
				httpMethod: 'POST',
				responseMode: 'onReceived',
				path: 'webhook',
			},
		],
		properties: [
			{
				displayName: 'Model',
				name: 'model',
				type: 'options',
				required: true,
				options: [
					{ name: 'Activity', value: 'activity' },
					{ name: 'Bill', value: 'bill' },
					{ name: 'Calendar Entry', value: 'calendar_entry' },
					{ name: 'Clio Payment', value: 'clio_payments_payment' },
					{ name: 'Communication', value: 'communication' },
					{ name: 'Contact', value: 'contact' },
					{ name: 'Document', value: 'document' },
					{ name: 'Folder', value: 'folder' },
					{ name: 'Matter', value: 'matter' },
					{ name: 'Task', value: 'task' },
				],
				default: 'matter',
				description: 'The Clio resource type to watch',
			},
			{
				displayName: 'Events',
				name: 'events',
				type: 'multiOptions',
				required: true,
				options: [
					{ name: 'Created', value: 'created' },
					{ name: 'Updated', value: 'updated' },
					{ name: 'Deleted', value: 'deleted' },
					{ name: 'Matter Opened', value: 'matter_opened' },
					{ name: 'Matter Closed', value: 'matter_closed' },
					{ name: 'Matter Pended', value: 'matter_pended' },
				],
				default: ['created', 'updated'],
				description: 'Which events to listen for',
			},
			{
				displayName: 'Fields',
				name: 'fields',
				type: 'string',
				default: '',
				placeholder: 'id,etag,description,status',
				description:
					'Comma-separated list of fields to include in the webhook payload. Leave empty for defaults (id, etag). Max 1000 characters.',
			},
		],
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const webhookData = this.getWorkflowStaticData('node');
				if (webhookData.webhookId) {
					try {
						await clioApiRequest.call(
							this,
							'GET',
							`/webhooks/${webhookData.webhookId}`,
							{},
							{ fields: 'id,status' },
						);
						return true;
					} catch {
						// Webhook no longer exists
						delete webhookData.webhookId;
						return false;
					}
				}
				return false;
			},

			async create(this: IHookFunctions): Promise<boolean> {
				const webhookUrl = this.getNodeWebhookUrl('default') as string;
				const model = this.getNodeParameter('model') as string;
				const events = this.getNodeParameter('events') as string[];
				const fieldsParam = this.getNodeParameter('fields', '') as string;

				const fields = fieldsParam || 'id,etag';

				// Set expiry to 30 days (max is 31)
				const expiresAt = new Date();
				expiresAt.setDate(expiresAt.getDate() + 30);

				const body: IDataObject = {
					url: webhookUrl,
					model,
					fields,
					events,
					expires_at: expiresAt.toISOString(),
				};

				const response = await clioApiRequest.call(
					this,
					'POST',
					'/webhooks',
					{ data: body },
					{ fields: 'id,shared_secret,status,expires_at' },
				);

				const webhookData = this.getWorkflowStaticData('node');
				const data = response.data as IDataObject;
				webhookData.webhookId = data.id;
				webhookData.sharedSecret = data.shared_secret;

				return true;
			},

			async delete(this: IHookFunctions): Promise<boolean> {
				const webhookData = this.getWorkflowStaticData('node');
				if (webhookData.webhookId) {
					try {
						await clioApiRequest.call(
							this,
							'DELETE',
							`/webhooks/${webhookData.webhookId}`,
						);
					} catch {
						// Already deleted, ignore
					}
					delete webhookData.webhookId;
					delete webhookData.sharedSecret;
				}
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const req = this.getRequestObject();
		const body = this.getBodyData() as IDataObject;

		// Handle Clio webhook handshake verification
		const hookSecret = req.headers['x-hook-secret'] as string | undefined;
		if (hookSecret) {
			const resp = this.getResponseObject();
			resp.setHeader('X-Hook-Secret', hookSecret);
			resp.status(200).end();
			return { noWebhookResponse: true, workflowData: [] };
		}

		return {
			workflowData: [
				this.helpers.returnJsonArray(body),
			],
		};
	}
}
