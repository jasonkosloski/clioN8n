import type {
	ICredentialType,
	INodeProperties,
	Icon,
	ICredentialTestRequest,
} from 'n8n-workflow';

export class ClioOAuth2Api implements ICredentialType {
	name = 'clioOAuth2Api';
	extends = ['oAuth2Api'];
	displayName = 'Clio OAuth2 API';
	documentationUrl = 'https://docs.developers.clio.com/api-docs/';
	icon: Icon = 'file:../nodes/Clio/clio.svg';

	properties: INodeProperties[] = [
		{
			displayName: 'Region',
			name: 'region',
			type: 'options',
			options: [
				{ name: 'United States', value: 'us' },
				{ name: 'Canada', value: 'ca' },
				{ name: 'Europe', value: 'eu' },
				{ name: 'Australia', value: 'au' },
			],
			default: 'us',
			description: 'The Clio data region your account is hosted in',
		},
		{
			displayName: 'Grant Type',
			name: 'grantType',
			type: 'hidden',
			default: 'authorizationCode',
		},
		{
			displayName: 'Authorization URL',
			name: 'authUrl',
			type: 'hidden',
			default:
				'={{$self["region"] === "ca" ? "https://ca.app.clio.com" : $self["region"] === "eu" ? "https://eu.app.clio.com" : $self["region"] === "au" ? "https://au.app.clio.com" : "https://app.clio.com"}}/oauth/authorize',
		},
		{
			displayName: 'Access Token URL',
			name: 'accessTokenUrl',
			type: 'hidden',
			default:
				'={{$self["region"] === "ca" ? "https://ca.app.clio.com" : $self["region"] === "eu" ? "https://eu.app.clio.com" : $self["region"] === "au" ? "https://au.app.clio.com" : "https://app.clio.com"}}/oauth/token',
		},
		{
			displayName: 'Authentication',
			name: 'authentication',
			type: 'hidden',
			default: 'body',
		},
	];

	test: ICredentialTestRequest = {
		request: {
			baseURL:
				'={{$credentials.region === "ca" ? "https://ca.app.clio.com" : $credentials.region === "eu" ? "https://eu.app.clio.com" : $credentials.region === "au" ? "https://au.app.clio.com" : "https://app.clio.com"}}',
			url: '/api/v4/users/who_am_i.json',
			method: 'GET',
		},
	};
}
