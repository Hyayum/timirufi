import { useEffect, useState } from "react";
import { Button } from "@mui/material";
import { peyudochiOne, toKatakana } from "@/common/peyudochi/util";
import { defaultOptions } from "@/common/peyudochi/letters";
import { BASE_PATH } from "@/config/config";

export default function Peyudochi() {
  const [result, setResult] = useState<string>("");
  
  useEffect(() => {
    document.title = "ペユドチ";
    genOne();
  }, []);

  const genOne = () => {
    const lengthWeights = [3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 8];
    const length = lengthWeights[Math.floor(Math.random() * lengthWeights.length)];
    setResult(toKatakana(peyudochiOne(defaultOptions, length, true).hiragana));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", marginTop: 80, padding: 16, gap: 16, backgroundColor: "#fff", minWidth: 300, maxWidth: 800 }}>
      <h1 style={{ fontSize: 32, textAlign: "center", color: "#223" }}>{result}</h1>
      <div style={{ display: "flex", justifyContent: "center", gap: 32 }}>
        <Button variant="text" color="primary" onClick={genOne}>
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