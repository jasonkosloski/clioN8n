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

function getBaseUrl(region: string): string {
	return regionBaseUrls[region] || regionBaseUrls.us;
}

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
