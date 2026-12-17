import { useEffect, useState } from "react";
import Head from "next/head";
import { defaultOptions } from "@/common/peyudochi/letters";
import { peyudochiOne } from "@/common/peyudochi/util";
import { BASE_PATH } from "@/config/config";

export default function Pydc() {
  const [result, setResult] = useState<{ hiragana: string, katakana: string }[]>([]);
  const [lettersFrom, setLettersFrom] = useState(4);
  const [lettersTo, setLettersTo] = useState(8);
  const [outputs, setOutputs] = useState(60);

  useEffect(() => {
    document.title = "ペ";
  }, []);

  const peyudochi = () => {
    const results: { hiragana: string, katakana: string }[] = [];
    for (let i = 0; i < outputs; i++) {
      const lengthWeights = Array.from({ length: Math.abs(lettersTo - lettersFrom) + 1 }).map((_, j) => j + Math.min(lettersFrom, lettersTo));
      const length = lengthWeights[Math.floor(Math.random() * lengthWeights.length)];
      const { hiragana, katakana } = peyudochiOne(defaultOptions, length, false);
      results.push({ hiragana, katakana });
    }
    setResult(results);
  };

  return (
    <div style={{ padding: 40, minHeight: 800, backgroundColor: "#fff" }}>
      <Head>
        <title>ペ</title>
        <meta property="og:image" content={BASE_PATH + "/peyu.png"} />
      </Head>
      <button
        onClick={peyudochi}
        style={{ cursor: "pointer", margin: 8 }}
      >
        ペ
      </button>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {result.length > 0 && result.map((res, i) => (
          <div key={i} style={{ fontSize: 12 }}>{res.hiragana}</div>
        ))}
      </div>
    </div>
  );
}