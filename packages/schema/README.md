# @dreameros/connectors-schema

The open connector contract for DreamerOS. It holds the `Provider` type, the
gateway endpoint contract, and a validator you can run on a connector before
you send it for review.

## Install

```
npm install @dreameros/connectors-schema
```

## Use

```js
import { validateConnector } from "@dreameros/connectors-schema";

const result = validateConnector({
  id: "my_tool",
  name: "My Tool",
  category: "work",
  auth_mode: "oauth",
  status: "coming_online",
  icon_slug: "my-tool",
  tagline: "What it does in one line.",
  tier_required: "light",
  ifp_rules: ["Reads your task list."]
});

console.log(result.valid, result.errors);
```

`validateRegistry(list)` checks a whole list and rejects a repeated id.

The package ships JavaScript and type files. It needs Node 18 or later.

Source and the full kit: https://github.com/gbude-sudo/dreameros-developer-kit
