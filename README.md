# n8n-nodes-clio

This is an [n8n](https://n8n.io/) community node that integrates with [Clio](https://www.clio.com/), a legal practice management platform.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

[Installation](#installation) · [Credentials](#credentials) · [Resources](#resources) · [Compatibility](#compatibility)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

1. Go to **Settings > Community Nodes**
2. Select **Install**
3. Enter `n8n-nodes-clio`
4. Agree to the risks and select **Install**

## Credentials

This node authenticates via **OAuth2**. You will need to:

1. Register an application at the [Clio Developer Portal](https://developers.clio.com)
2. Set the OAuth callback URL to your n8n instance's callback URL (shown in the credential setup screen)
3. Copy your **Client ID** and **Client Secret** into the n8n credential
4. Select your **Region** (United States, Canada, Europe, or Australia)

## Resources

The Clio node supports the following resources and operations:

| Resource | Operations |
|---|---|
| **Contact** | Create, Delete, Get, Get Many, Update |
| **Matter** | Create, Delete, Get, Get Many, Update |
| **Task** | Create, Delete, Get, Get Many, Update |
| **Activity** | Create, Delete, Get, Get Many, Update |
| **Calendar Entry** | Create, Delete, Get, Get Many, Update |
| **Note** | Create, Delete, Get, Get Many, Update |
| **Bill** | Get, Get Many, Update |

## Compatibility

Tested with n8n version 1.x. Requires n8n Nodes API version 1.

## License

[MIT](LICENSE)
