import { describe, expect, test } from "bun:test";
import { isPreviewHost } from "../src/lib/preview-host";

describe("preview host classification", () => {
  test("the project's own preview hosts are previews", () => {
    expect(isPreviewHost("id-preview--ad30e685-bb2b-4dc9-9b50-8245cfcc776b.lovable.app")).toBe(true);
    expect(isPreviewHost("id-preview-6--ad30e685-bb2b-4dc9-9b50-8245cfcc776b.lovable.app")).toBe(true);
    expect(isPreviewHost("id-preview-a1b2c3--ad30e685-bb2b-4dc9-9b50-8245cfcc776b.lovable.app")).toBe(true);
    expect(isPreviewHost("preview--region17ghana.lovable.app")).toBe(true);
    expect(isPreviewHost("live--ad30e685-bb2b-4dc9-9b50-8245cfcc776b.workspace.lovable.app")).toBe(true);
    expect(isPreviewHost("live--ad30e685-bb2b-4dc9-9b50-8245cfcc776b-thr_9x2.workspace.lovable.app")).toBe(true);
    expect(isPreviewHost("project--ad30e685-bb2b-4dc9-9b50-8245cfcc776b-dev.lovable.app")).toBe(true);
    expect(isPreviewHost("ID-PREVIEW--AD30E685-BB2B-4DC9-9B50-8245CFCC776B.LOVABLE.APP")).toBe(true);
    expect(isPreviewHost("preview--region17ghana.gptengineer.run")).toBe(true);
    expect(isPreviewHost("localhost:8080")).toBe(true);
  });

  test("published and look-alike hosts are not previews", () => {
    expect(isPreviewHost("r17gh.com")).toBe(false);
    expect(isPreviewHost("www.r17gh.com")).toBe(false);
    expect(isPreviewHost("region17ghana.lovable.app")).toBe(false);
    expect(isPreviewHost("project--ad30e685-bb2b-4dc9-9b50-8245cfcc776b.lovable.app")).toBe(false);
    expect(isPreviewHost("live--ad30e685-bb2b-4dc9-9b50-8245cfcc776b.lovable.app")).toBe(false);
    expect(isPreviewHost("id-preview--ad30e685-bb2b-4dc9-9b50-8245cfcc776b.evil.test")).toBe(false);
    expect(isPreviewHost("preview--region17ghana.lovable.app.evil.test")).toBe(false);
    expect(isPreviewHost("notpreview--region17ghana.lovable.app")).toBe(false);
    expect(isPreviewHost("")).toBe(false);
    expect(isPreviewHost(undefined)).toBe(false);
  });
});
