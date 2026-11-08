# JavaScript Graph Paging, HAR API Surface & Version Diffing Recipes

## 1. Exact `inspect_analysis_view` Recipes for JS/Electron

Replace `ev_ACTUAL_PARENT_ID` with `normalized_result.parent_evidence_id` from `analyze_javascript_application` (`detail: "summary"`):

### Step A — Page Module Identities
```json
{
  "source": { "kind": "retained-evidence", "evidence_id": "ev_ACTUAL_PARENT_ID" },
  "view": { "kind": "page", "collection": "modules", "offset": 0, "limit": 24 }
}
```

### Step B — Read One Specific Module Node
```json
{
  "source": { "kind": "retained-evidence", "evidence_id": "ev_ACTUAL_PARENT_ID" },
  "view": {
    "kind": "item",
    "collection": "modules",
    "selector": { "node_id": "jag_node_ACTUAL_NODE_ID" }
  }
}
```

### Step C — Query Specific File Properties Without Full Graph
```json
{
  "source": { "kind": "retained-evidence", "evidence_id": "ev_ACTUAL_PARENT_ID" },
  "view": {
    "kind": "javascript-facts",
    "where": { "paths": ["package.json", "preload.js"] },
    "property_keys": ["name", "operation", "analysis_status"],
    "include_available_property_keys": true,
    "limit": 32
  }
}
```

### Step D — Trace a Feature (Terminal Paths First)
```json
{
  "application": { "kind": "retained-evidence", "evidence_id": "ev_ACTUAL_PARENT_ID" },
  "seed": "clipboard:write-rich",
  "direction": "both",
  "view": { "kind": "feature-trace", "collection": "paths" }
}
```

---

## 2. Projecting REST API Surface from a Saved `.har`

After `inspect_web_network_capture` retains `ev_HAR_PARENT_ID`:

```json
{
  "source": { "kind": "retained-evidence", "evidence_id": "ev_HAR_PARENT_ID" },
  "view": {
    "kind": "api-surface",
    "include_query_parameter_names": true,
    "offset": 0,
    "limit": 50
  }
}
```

- Groups observed HTTP traffic by method, origin, and inferred path template (`/api/orders/{id}`).
- Query parameter names are observed keys (values omitted for safety); they do not prove server-side required/optional schema constraints.

---

## 3. Comparing Two JS / Electron Application Versions

1. Run `analyze_javascript_application` once on `v1` and once on `v2`.
2. Call `compare_application_versions` passing both `parent_evidence_id`s as `retained-evidence`. Trust only digest, source-map, or structural-fingerprint matches—webpack numeric chunk IDs and minified identifiers (`e`, `t`, `n`) are not stable identities.
3. To inspect how one specific exported function's returned object shape changed across versions, call `compare_javascript_export_shapes` with explicit module paths and export names, checking `property_inventories` and `presence` before assuming `unknown` means absent.

