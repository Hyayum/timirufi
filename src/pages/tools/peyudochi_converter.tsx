import { useState } from "react";
import Head from "next/head";
import {
  Button,
  Checkbox,
  FormGroup,
  FormControlLabel,
  TextField,
} from "@mui/material";
import { parseLetters, toAlphabet, toRhythm, countMora, toVowel, simplify } from "@/common/peyudochi/analyze";
import { BASE_PATH } from "@/config/config";

export default function PeyudochiConverter() {
  const [input, setInput] = useState("");
  const [useShortConsonant, setUseShortConsonant] = useState(false);
  const [alphabetResults, setAlphabetResult] = useState<string[]>([]);
  const [rhythmResults, setRhythmResult] = useState<string[]>([]);
  const [moraResults, setMoraResult] = useState<string[]>([]);
  const [vowelResults, setVowelResult] = useState<string[]>([]);
  const [simplifiedResults, setSimplifiedResult] = useState<string[]>([]);

  const analyze = () => {
    const inputs = input.split("\n").map(t => t.trim());
    const alphabets: string[] = [];
    const rhythms: string[] = [];
    const moras: string[] = [];
    const vowels: string[] = [];
    const simplifieds: string[] = [];
    for (const text of inputs) {
      try {
        const parsed = parseLetters(text);
        const alphabet = toAlphabet(parsed, useShortConsonant);
        const rhythm = toRhythm(parsed);
        const mora = countMora(parsed);
        const vowel = toVowel(parsed);
        const simplified = simplify(parsed);
        alphabets.push(alphabet);
        rhythms.push(rhythm);
        moras.push(mora);
        vowels.push(vowel);
        simplifieds.push(simplified);
      } catch {
        alphabets.push("!!!ERROR!!!");
        rhythms.push("!!!ERROR!!!");
        moras.push("!!!ERROR!!!");
        vowels.push("!!!ERROR!!!");
        simplifieds.push("!!!ERROR!!!");
      }
    }
    setAlphabetResult(alphabets);
    setRhythmResult(rhythms);
    setMoraResult(moras);
    setVowelResult(vowels);
    setSimplifiedResult(simplifieds);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 80, padding: 32 }}>
      <Head>
        <title>ペユドチ変換・分析ツール</title>
        <meta property="og:image" content={BASE_PATH + "/peyu.png"} />
      </Head>
      <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
        <Button onClick={analyze} variant="contained" size="large" color="success">
          変換
        </Button>
        <FormGroup sx={{ ml: 1 }}>
          <FormControlLabel
            control={
              <Checkbox checked={useShortConsonant} onClick={() => setUseShortConsonant(prev => !prev)} />
            }
            label="1文字子音を使用"
          />
        </FormGroup>
      </div>
      <div style={{ display: "flex", gap: 32 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 320 }}>
          <div style={{ fontSize: 16 }}>入力</div>
          <TextField
            multiline
            minRows={30}
            size="small"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={`フュネッヂャン\nざいぱび\nパエンネ\nウヒャグ\nチュメユギュン\nぽっげあね\nないぷえ\nウェグネ`}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 240 }}>
          <div style={{ fontSize: 16 }}>アルファベット</div>
          <TextField
            multiline
            minRows={30}
            size="small"
            slotProps={{ input: { readOnly: true } }}
            value={alphabetResults.join("\n")}
            sx={{ backgroundColor: "#f0fcff" }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 160 }}>
          <div style={{ fontSize: 16 }}>リズム</div>
          <TextField
            multiline
            minRows={30}
            size="small"
            slotProps={{ input: { readOnly: true } }}
            value={rhythmResults.join("\n")}
            sx={{ backgroundColor: "#f0fcff" }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 64 }}>
          <div style={{ fontSize: 16 }}>長さ</div>
          <TextField
            multiline
            minRows={30}
            size="small"
            slotProps={{ input: { readOnly: true } }}
            value={moraResults.join("\n")}
            sx={{ backgroundColor: "#f0fcff" }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 240 }}>
          <div style={{ fontSize: 16 }}>母音</div>
          <TextField
            multiline
            minRows={30}
            size="small"
            slotProps={{ input: { readOnly: true } }}
            value={vowelResults.join("\n")}
            sx={{ backgroundColor: "#f0fcff" }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 240 }}>
          <div style={{ fontSize: 16 }}>単純化</div>
          <TextField
            multiline
            minRows={30}
            size="small"
            slotProps={{ input: { readOnly: true } }}
            value={simplifiedResults.join("\n")}
            sx={{ backgroundColor: "#f0fcff" }}
          />
        </div>
      </div>
    </div>
  );
}