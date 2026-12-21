#!/usr/bin/env node
import { fileURLToPath } from "node:url";
import { buildRegistry } from "../../scripts/build-registry.mjs";

buildRegistry(fileURLToPath(new URL("../", import.meta.url)));
