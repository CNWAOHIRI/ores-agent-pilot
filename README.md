# Ores Tech · Agent Pilot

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
