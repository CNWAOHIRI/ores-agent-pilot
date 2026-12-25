# Ores Tech · Agent Pilot

<!-- ores-trial-16 -->
### Hosted trial · Ores Tech Agent Suite

[Request a trial key](mailto:nwaohiriemekaa@gmail.com?subject=Agent%20Suite%20trial) · [Tool schemas](https://ores-suite-e33d6406c8fc.agentfleethub.workers.dev/catalog) · [Ores Tech](https://orestech.net)

Connect over Streamable HTTP at `https://ores-suite-e33d6406c8fc.agentfleethub.workers.dev/mcp`. Set the Authorization header to Bearer followed by a space and your private trial key. List tools, then try Reader with `{"html":"<h1>Hello</h1>"}`. Use public sample data only. Keep keys out of Git and issues.

Each approved account gets 25 attempts per UTC day across ten tools, up to 5 per rolling minute. Daily sublimits are 3 Tender, 5 Parse and 5 LiquiScope. Billing is off. This offer applies to the suite only.
<!-- /ores-trial-16 -->

<!-- ores-discovery-v1 -->
Ores Tech · Filter BBC Business headlines and screen UK procurement notices through MCP

**Access** · MCP with bearer credential · [Agent instructions](SKILL.md) · [Service catalog](catalog.json) · [MCP configuration](server.json) · [Request pilot access](https://github.com/CNWAOHIRI/ores-agent-pilot/issues)

Never post credentials or confidential notices in issues.


Run the business and procurement MCP pilot on Cloudflare Workers. Configure PILOT_KEY as a Worker secret before deployment.

## Local tests

Use Node.js 24 and npm.

```sh
npm ci
npm test
```

## Service modules

These modules are separate projects. The pilot exposes only its own tools.

- [ores-reader](https://github.com/CNWAOHIRI/ores-reader)
- [ores-distill](https://github.com/CNWAOHIRI/ores-distill)
- [ores-entity](https://github.com/CNWAOHIRI/ores-entity)
- [ores-parse](https://github.com/CNWAOHIRI/ores-parse)
- [ores-router](https://github.com/CNWAOHIRI/ores-router)
- [ores-guard](https://github.com/CNWAOHIRI/ores-guard)
- [ores-verify](https://github.com/CNWAOHIRI/ores-verify)
- [ores-signals](https://github.com/CNWAOHIRI/ores-signals)
- [ores-tender](https://github.com/CNWAOHIRI/ores-tender)
- [ores-liquiscope](https://github.com/CNWAOHIRI/ores-liquiscope)

---
Built by **Ores Tech** · Agent Services
