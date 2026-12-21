import { Button } from "../primitives/button";
import { Input } from "../primitives/input";
import { Badge } from "../primitives/badge";

export const examples = (
  <>
    <Input aria-label="Name" />
    <Badge>Active</Badge>
    <Button size="icon" aria-label="Create">
      +
    </Button>
    <Button type="submit" loading loadingLabel="Saving">
      Save
    </Button>
    {/* @ts-expect-error Square buttons require an accessible name */}
    <Button size="icon">+</Button>
    {/* @ts-expect-error Unsupported sizes must not silently use the default */}
    <Button size="xl">Large</Button>
    {/* @ts-expect-error Unknown variants must not bypass semantic roles */}
    <Button variant="red">Remove</Button>
  </>
);
