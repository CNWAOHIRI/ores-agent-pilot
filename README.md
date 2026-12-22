# Ores Tech · Agent Pilot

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
