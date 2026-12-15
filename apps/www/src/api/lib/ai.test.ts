import { expect, test } from "vite-plus/test";

import { eventStreamToText } from "./ai";

/** Feeds the chunks through the transform, as the network would split them. */
async function textOf(chunks: ReadonlyArray<string>) {
  const encoder = new TextEncoder();
  const source = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });
  return new Response(source.pipeThrough(eventStreamToText())).text();
}

test("keeps only the text of each event", async () => {
  expect(
    await textOf([
      'data: {"response":"Hel"}\n\n',
      'data: {"response":"lo"}\n\n',
      "data: [DONE]\n\n",
    ]),
  ).toBe("Hello");
});

test("joins an event split across chunks", async () => {
  expect(await textOf(['data: {"respo', 'nse":"Hi"}\n', 'data: {"response":"!"}'])).toBe("Hi!");
});

test("skips events without text and malformed ones", async () => {
  expect(
    await textOf([
      'data: {"usage":{}}\n',
      "data: not json\n",
      'data: {"response":null}\n',
      ": ping\n",
    ]),
  ).toBe("");
});
