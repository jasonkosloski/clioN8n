import type { ICredentialType, INodeProperties, Icon } from 'n8n-workflow';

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
			default: 'https://app.clio.com/oauth/authorize',
		},
		{
			displayName: 'Access Token URL',
			name: 'accessTokenUrl',
			type: 'hidden',
			default: 'https://app.clio.com/oauth/token',
		},
		{
			displayName: 'Authentication',
			name: 'authentication',
			type: 'hidden',
			default: 'body',
		},
	];
}
