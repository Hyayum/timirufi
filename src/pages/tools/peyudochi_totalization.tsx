import { useState } from "react";
import Head from "next/head";
import {
  Button,
  TextField,
} from "@mui/material";
import { defaultOptions, type Letter, sortedConsonants, sortedVowels } from "@/common/peyudochi/letters";
import { parseLetters } from "@/common/peyudochi/analyze";
import { hsvToRgb } from "@/common/chord/model";
import { BASE_PATH } from "@/config/config";

type LetterCount = Letter & {
  count: number;
};

export default function PeyudochiTotalization() {
  const [input, setInput] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [usedResults, setUsedResults] = useState<LetterCount[]>([]);
  const [lastUsedResults, setLastUsedResults] = useState<LetterCount[]>([]);
  const [startResults, setStartResults] = useState<LetterCount[]>([]);
  const [endResults, setEndResults] = useState<LetterCount[]>([]);

  const sum = (result: LetterCount[], letter: string, diff: number) => {
    const target = result.find(l => l.letter == letter);
    if (target) {
      target.count += diff;
    }
  };

  const setValue = (result: LetterCount[], letter: string, value: number) => {
    const target = result.find(l => l.letter == letter);
    if (target) {
      target.count = value;
    }
  };

  const totalize = () => {
    setErrors([]);
    const used: LetterCount[] = defaultOptions.map(opt => ({ letter: opt.letter, elements: opt.elements, count: 0 }));
    const lastUsed: LetterCount[] = defaultOptions.map(opt => ({ letter: opt.letter, elements: opt.elements, count: 0 }));
    const start: LetterCount[] = defaultOptions.map(opt => ({ letter: opt.letter, elements: opt.elements, count: 0 }));
    const end: LetterCount[] = defaultOptions.map(opt => ({ letter: opt.letter, elements: opt.elements, count: 0 }));
    const errors = [];
    const inputs = input.split("\n").map(t => t.trim()).filter(t => t);
    for (const [i, text] of inputs.entries()) {
      try {
        const parsed = parseLetters(text);
        for (const [j, letter] of parsed.entries()) {
          sum(used, letter.letter, 1);
          setValue(lastUsed, letter.letter, i);
          if (j == 0) sum(start, letter.letter, 1);
          if (j == parsed.length - 1) sum(end, letter.letter, 1);
        }
      } catch {
        errors.push(text);
      }
    }
    setErrors(errors);
    setUsedResults(used);
    setLastUsedResults(lastUsed);
    setStartResults(start);
    setEndResults(end);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 80, padding: 32 }}>
      <Head>
        <title>ペユドチ集計ツール</title>
        <meta property="og:image" content={BASE_PATH + "/peyu.png"} />
      </Head>
      <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
        <Button onClick={totalize} variant="contained" size="large" color="success">
          集計
        </Button>
      </div>
      <div style={{ display: "flex", gap: 80 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 320 }}>
          <div style={{ fontSize: 16 }}>入力</div>
          {errors.length > 0 && <div style={{ color: "#f44" }}>解析不能: {errors.join(", ")}</div>}
          <TextField
            multiline
            minRows={30}
            size="small"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={`ショエレッチェン\nゆっとぅいあ\nぴだいにり\nトゥエズ\nシュイギュン\nメッドゥン\nきゃいでぃん\nキヌギノシュ`}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 16 }}>使用回数</div>
            <KanaMatrix result={usedResults} h={0} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 16 }}>最終使用</div>
            <KanaMatrix result={lastUsedResults} h={150} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 16 }}>先頭使用回数</div>
            <KanaMatrix result={startResults} h={30} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 16 }}>末尾使用回数</div>
            <KanaMatrix result={endResults} h={210} />
          </div>
        </div>
      </div>
    </div>
  );
}

const KanaMatrix = ({ result, h }: { result: LetterCount[], h: number }) => {
  if (result.length == 0) return;
  const min = [...result].sort((a, b) => a.count - b.count)[0].count;
  const max = [...result].sort((a, b) => b.count - a.count)[0].count;
  const color = (count: number) => {
    return hsvToRgb(h, 50 * (count - min) / ((max - min) || 1), 100);
  };
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {sortedConsonants.map(c => (
        <div key={c} style={{ display: "flex" }}>
          {sortedVowels.map(vs => {
            const targetElements = [c, ...vs];
            const letter = result.find(l => l.elements.length == targetElements.length && l.elements.every((e, i) => e == targetElements[i]));
            return letter ? (
              <KanaCell key={targetElements.join("")} letter={letter.letter} count={letter.count} color={color(letter.count)} />
            ) : (
              <KanaCell key={targetElements.join("")} letter="" count={null} color="#fff" />
            );
          })}
        </div>
      ))}
      <div style={{ display: "flex" }}>
        {result.filter(l => l.elements.length == 1).map(l => (
          <KanaCell key={l.letter} letter={l.letter} count={l.count} color={color(l.count)} />
        ))}
      </div>
      <div style={{ display: "flex" }}>
        {result.filter(l => l.elements.length == 0).map(l => (
          <KanaCell key={l.letter} letter={l.letter} count={l.count} color={color(l.count)} />
        ))}
      </div>
    </div>
  );
};

const KanaCell = ({ letter, count, color }: { letter: string, count: number | null, color: string }) => {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      backgroundColor: count === null ? "#eee": "#fff",
      border: "1px solid #ccc",
      marginLeft: -1,
      marginTop: -1,
      padding: 2,
      width: 64,
    }}>
      <div style={{ color: "#888", fontSize: 14 }}>{letter}</div>
      <div style={{ fontWeight: "bold", backgroundColor: color, width: "100%", textAlign: "center" }}>{count}</div>
    </div>
  );
};