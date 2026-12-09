import { useEffect, useState } from "react";
import Head from "next/head";
import { Button } from "@mui/material";
import { Replay } from "@mui/icons-material";
import { peyudochiOne } from "@/common/peyudochi/util";
import { defaultOptions } from "@/common/peyudochi/letters";
import { BASE_PATH } from "@/config/config";

export default function Peyudochi() {
  const [result, setResult] = useState<{ hiragana: string, katakana: string }>({ hiragana: "", katakana: "" });
  
  useEffect(() => {
    genOne();
  }, []);

  const genOne = () => {
    const lengthWeights = [3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 8];
    const length = lengthWeights[Math.floor(Math.random() * lengthWeights.length)];
    setResult(peyudochiOne(defaultOptions, length, true));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", marginTop: 80, padding: 16, gap: 16, backgroundColor: "#fff", minWidth: 300, maxWidth: 800 }}>
      <Head>
        <title>ランダムな単語が出てくるページ</title>
        <meta property="og:image" content="https://hyayum.github.io/timirufi/peyu.png" />
      </Head>
      <div style={{ fontSize: 32, textAlign: "center", color: "#223", fontWeight: "bold", marginTop: 8 }}>{result.katakana}</div>
      <div style={{ fontSize: 14, textAlign: "center", color: "#889" }}>{result.hiragana}</div>
      <div style={{ display: "flex", justifyContent: "center", gap: 32 }}>
        <Button variant="text" color="primary" onClick={genOne} startIcon={<Replay/>}>
          再生成
        </Button>
        <a href={`${BASE_PATH}/tools/peyudochi`}>
          <Button variant="text" color="primary">
            ⇒もっとペユドチする
          </Button>
        </a>
      </div>
    </div>
  );
}