import { describe, expect, it } from "vitest";

import { writeCsvDocument } from "./csv-document";

describe("writeCsvDocument", () => {
  it("starts with a byte order mark and ends every row with CRLF, so Excel reads accents", () => {
    expect(
      writeCsvDocument([
        ["Región", "Emergencias"],
        ["Áncash", "12"],
      ]),
    ).toBe("\uFEFFRegión,Emergencias\r\nÁncash,12\r\n");
  });

  it("quotes the fields that hold a comma, a quote or a line break", () => {
    expect(writeCsvDocument([["Lima, Callao", 'dice "hola"', "a\nb", "simple"]])).toBe(
      '\uFEFF"Lima, Callao","dice ""hola""","a\nb",simple\r\n',
    );
  });
});
