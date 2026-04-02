import type {
	IExecuteFunctions,
	IHookFunctions,
	ILoadOptionsFunctions,
	IDataObject,
	JsonObject,
	IHttpRequestMethods,
	IRequestOptions,
} from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';

const regionBaseUrls: Record<string, string> = {
	us: 'https://app.clio.com',
	ca: 'https://ca.app.clio.com',
	eu: 'https://eu.app.clio.com',
	au: 'https://au.app.clio.com',
};

export function getBaseUrl(region: string): string {
	return regionBaseUrls[region] || regionBaseUrls.us;
}

export const defaultFields: Record<string, string> = {
	contact:
		'id,etag,name,first_name,last_name,type,title,company,email_addresses,phone_numbers,addresses,created_at,updated_at',
	matter:
		'id,etag,display_number,description,status,open_date,close_date,client{id,name},responsible_attorney{id,name},practice_area{id,name},billing_method,created_at,updated_at',
	task: 'id,etag,name,description,priority,status,due_at,completed_at,assignee{id,name},matter{id,display_number,description},created_at,updated_at',
	activity:
		'id,etag,type,date,quantity,price,total,note,billed,user{id,name},matter{id,display_number,description},activity_description{id,name},created_at,updated_at',
	calendar_entry:
		'id,etag,summary,description,start_at,end_at,all_day,location,matter{id,display_number,description},attendees{id,name,type},created_at,updated_at',
	note: 'id,etag,subject,detail,date,regarding{id,type},created_at,updated_at',
	bill: 'id,etag,number,subject,state,issued_at,due_date,total,paid,pending,balance,matter{id,display_number,description},client{id,name},created_at,updated_at',
	document:
		'id,etag,name,content_type,created_at,updated_at,latest_document_version{id,uuid,put_url,put_headers,content_type,filename},matter{id,display_number,description},parent{id,name}',
	folder:
		'id,etag,name,parent{id,name},matter{id,display_number,description},created_at,updated_at',
	communication:
		'id,etag,subject,body,type,date,matter{id,display_number,description},senders{id,name,type},receivers{id,name,type},created_at,updated_at',
	user: 'id,etag,name,first_name,last_name,email,enabled,subscription_type,created_at,updated_at',
	relationship:
		'id,etag,description,contact{id,name},matter{id,display_number,description},created_at,updated_at',
	custom_field:
		'id,etag,name,field_type,displayed,required,parent_type,picklist_options{id,option},created_at,updated_at',
	webhook:
		'id,etag,url,model,events,fields,status,shared_secret,expires_at,created_at,updated_at',
};

export async function clioApiRequest(
	this: IExecuteFunctions | ILoadOptionsFunctions | IHookFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject = {},
	query: IDataObject = {},
): Promise<IDataObject> {
	const credentials = await this.getCredentials('clioOAuth2Api');
	const region = (credentials.region as string) || 'us';
	const baseUrl = getBaseUrl(region);

	const options: IRequestOptions = {
		method,
		uri: `${baseUrl}/api/v4${endpoint}.json`,
		qs: query,
		body,
		json: true,
	};

	if (Object.keys(body).length === 0) {
		delete options.body;
	}

	try {
		return (await this.helpers.requestOAuth2.call(
			this,
			'clioOAuth2Api',
			options,
		)) as IDataObject;
	} catch (error) {
		throw new NodeApiError(this.getNode(), error as JsonObject);
	}
}

export async function clioApiRequestAllItems(
	this: IExecuteFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject = {},
	query: IDataObject = {},
): Promise<IDataObject[]> {
	const returnData: IDataObject[] = [];
	let responseData: IDataObject;

	query.limit = 200;
	query.offset = 0;

	do {
		responseData = await clioApiRequest.call(this, method, endpoint, body, query);
		const items = responseData.data as IDataObject[];
		if (items) {
			returnData.push(...items);
		}
		query.offset = (query.offset as number) + (query.limit as number);
	} while (
		responseData.meta &&
		(responseData.meta as IDataObject).paging &&
		((responseData.meta as IDataObject).paging as IDataObject).next
	);

	return returnData;
}
