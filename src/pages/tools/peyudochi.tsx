import { useEffect, useState, useRef, useLayoutEffect } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Grid2 as Grid,
  TextField,
  Typography,
} from "@mui/material";
import { CopyAll } from "@mui/icons-material";
import Head from "next/head";
import { keyframes } from "@mui/system";
import Link from "next/link";
import OutBoundLink from "@/component/OutboundLink";
import NumberField from "@/component/NumberField";
import { type LetterOption, defaultOptions, sortedConsonants, sortedVowels } from "@/common/peyudochi/letters";
import { pickLetter, toKatakana, replaceTempLetter, peyudochiOne } from "@/common/peyudochi/util";
import { BASE_PATH } from "@/config/config";

type SavedSettings = {
  changedWeights: Record<string, number>;
  letters?: number; // 過去のもの
  lettersFrom?: number;
  lettersTo?: number;
  outputs?: number;
  katakana?: boolean;
  easyMode?: boolean;
  searchTarget?: string;
};

export default function Peyudochi() {
  const [options, setOptions] = useState(defaultOptions);
  const [result, setResult] = useState<{ hiragana: string, katakana: string }[]>([]);
  const [lettersFrom, setLettersFrom] = useState(4);
  const [lettersTo, setLettersTo] = useState(8);
  const [outputs, setOutputs] = useState(60);
  const [katakana, setKatakana] = useState(false);
  const [share, setShare] = useState("");
  const [easyMode, setEasyMode] = useState(true);
  const [searchTarget, setSearchTarget] = useState("");
  const [skipGuard, setSkipGuard] = useState(0);
  const [savedSettings, setSavedSettings] = useState<SavedSettings>({ changedWeights: {} });
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    document.title = "ペユドチ生成機";
  }, []);

  useEffect(() => {
    const savedSettings = localStorage.getItem("peyudochiSettings");
    if (savedSettings) {
      try {
        const settings: SavedSettings = JSON.parse(savedSettings);
        if (settings.changedWeights && typeof settings.changedWeights === "object") {
          const currentOptions = [...options];
          for (const letter in settings.changedWeights) {
            if (typeof settings.changedWeights[letter] === "number") {
              const index = currentOptions.findIndex((opt) => opt.letter == letter);
              if (index == -1) continue;
              currentOptions[index] = { ...currentOptions[index], weight: Math.max(Number(settings.changedWeights[letter]), 0) };
            }
          }
          setOptions(currentOptions);
        }
        if (typeof settings.lettersFrom === "number" && typeof settings.lettersTo === "number") {
          setLettersFrom(Math.floor(Math.max(settings.lettersFrom, 0)));
          setLettersTo(Math.floor(Math.max(settings.lettersTo, 0)));
        } else if (typeof settings.letters === "number") {
          setLettersFrom(Math.floor(Math.max(settings.letters, 0)));
          setLettersTo(Math.floor(Math.max(settings.letters, 0)));
        }
        if (typeof settings.outputs === "number") {
          setOutputs(Math.floor(Math.max(settings.outputs, 0)));
        }
        if (typeof settings.katakana === "boolean") {
          setKatakana(settings.katakana);
        }
        if (typeof settings.easyMode === "boolean") {
          setEasyMode(settings.easyMode);
        }
        if (typeof settings.searchTarget === "string") {
          setSearchTarget(settings.searchTarget);
        }
        setSavedSettings(settings);
      } catch {
        setSavedSettings({ changedWeights: {} });
      }
    } else {
      setSavedSettings({ changedWeights: {} });
    }
    setIsReady(true);
  }, []);

  useEffect(() => {
    localStorage.setItem("peyudochiSettings", JSON.stringify(savedSettings));
  }, [savedSettings]);

  const onChangeLettersFrom = (v: number) => {
    setLettersFrom(v);
    setSavedSettings(prev => ({ ...prev, lettersFrom: v }));
  };
  const onChangeLettersTo = (v: number) => {
    setLettersTo(v);
    setSavedSettings(prev => ({ ...prev, lettersTo: v }));
  };
  const onChangeOutputs = (v: number) => {
    setOutputs(v);
    setSavedSettings(prev => ({ ...prev, outputs:v }));
  };
  const onChangeKatakana = (v: boolean) => {
    setKatakana(v);
    setSavedSettings(prev => ({ ...prev, katakana: v }));
  };
  const onChangeEasyMode = (v: boolean) => {
    setEasyMode(v);
    setSavedSettings(prev => ({ ...prev, easyMode: v }));
  };
  const onChangeSearchTarget = (v: string) => {
    setSearchTarget(v);
    setSavedSettings(prev => ({ ...prev, searchTarget: v }));
  };

  const changeOption = (letter: string, weight: number) => {
    const index = options.findIndex((opt) => opt.letter == letter);
    options[index] = { ...options[index], weight: weight };
    setOptions([...options]);
    setSavedSettings(prev => ({ ...prev, changedWeights: { ...prev.changedWeights, [letter]: weight } }));
  };

  const isTarget = (res: { hiragana: string, katakana: string }) => {
    try {
      return searchTarget && (res.katakana.match(searchTarget) || res.hiragana.match(searchTarget));
    } catch {
      return searchTarget && (res.katakana.includes(searchTarget) || res.hiragana.includes(searchTarget));
    }
  };

  const peyudochi = () => {
    if (skipGuard > 0) {
      setSkipGuard(skipGuard - 1);
      return;
    }
    const results: { hiragana: string, katakana: string }[] = [];
    for (let i = 0; i < outputs; i++) {
      const lengthWeights = Array.from({ length: Math.abs(lettersTo - lettersFrom) + 1 }).map((_, j) => j + Math.min(lettersFrom, lettersTo));
      const length = lengthWeights[Math.floor(Math.random() * lengthWeights.length)];
      const { hiragana, katakana } = peyudochiOne(options, length, easyMode);
      results.push({ hiragana, katakana });
    }
    setResult(results);
    if (results.some(isTarget)) {
      setSkipGuard(5);
    }
  };

  const rainbowColorString = (hover: boolean) => {
    const light = hover ? "ff" : "ee";
    const dark = hover ? "88" : "66";
    const gradation = Array.from({ length: 2 + 1 }).join(`#${light}${dark}${dark}, #${light}${light}${dark}, #${dark}${light}${dark}, #${dark}${light}${light}, #${dark}${dark}${light}, #${light}${dark}${light}, `) + `#${light}${dark}${dark}`
    return `linear-gradient(45deg, ${gradation})`;
  };
  const rainbowKeyframe = keyframes`
    0%   { background-position: 0% 100%; }
    100% { background-position: 100% 0%; }
  `;
  const animationProps = {
    backgroundSize: "200% 200%",
    animation: `${rainbowKeyframe} 1.5s linear infinite`,
  };

  return (
    <Grid container spacing={5} sx={{ p: 5, pb: 20, minWidth: 920 }}>
      <Head>
        <title>ペユドチ生成機</title>
        <meta property="og:image" content="https://hyayum.github.io/timirufi/peyu.png" />
        <meta property="og:description" content="平仮名/片仮名をランダムに出力してオリジナルの固有名詞を作るやつを、文字ごとに確率を設定したりできるようにしたもの" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@Timirufi" />
        <meta name="twitter:title" content="ペユドチ生成機" />
        <meta name="twitter:description" content="だれでもペユドチができるツール (平仮名/片仮名をランダムに出力してオリジナルの固有名詞を作るやつを、文字ごとに確率を設定したりできるようにしたもの)" />
        <meta name="twitter:image" content="https://hyayum.github.io/timirufi/peyu.png" />
      </Head>
      <Grid size={12}>
        <Typography variant="h4" sx={{ textAlign: "center" }}>
          ペユドチ生成機
        </Typography>
      </Grid>
      {isReady && (<>
      <Grid size={12}>
        <Accordion sx={{ mb: 1 }}>
          <AccordionSummary id="options">
            確率の設定 {options.some(opt => opt.weight != defaultOptions.find((o) => o.letter == opt.letter)?.weight) ? "*": ""}
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ display: "flex", alignItems: "center", mb: 3, gap: 3 }}>
              <Typography variant="body2">文字(音)ごとの確率の比重を0.5単位で設定できます</Typography>
              <Button variant="outlined" size="small" onClick={() => { setOptions([ ...defaultOptions ]); setSavedSettings(prev => ({ ...prev, changedWeights: {} })); }}>
                リセット
              </Button>
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {sortedConsonants.map(c => (
                <Box sx={{ display: "flex" }} key={c}>
                  {sortedVowels.map(vs => {
                    const targetElements = [c, ...vs];
                    const opt = options.filter(opt => !easyMode || !opt.minor).find(opt => opt.elements.length == targetElements.length && opt.elements.every((e, i) => e == targetElements[i]));
                    return opt ? (
                      <Box sx={{ width: 80 }} key={targetElements.join("")}>
                        <NumberField
                          label={opt.letter}
                          value={opt.weight}
                          variant="outlined"
                          size="small"
                          onChange={(e) => changeOption(opt.letter, Math.max(Number(e.target.value), 0))}
                          fullWidth
                          sx={{ backgroundColor: opt.weight != defaultOptions.find((o) => o.letter == opt.letter)?.weight ? "#ffc" : "transparent" }}
                        />
                      </Box>
                    ) : (
                      <Box sx={{ width: 80 }} key={targetElements.join("")}></Box>
                    );
                  })}
                </Box>
              ))}
              <Box sx={{ display: "flex" }}>
                {options.filter(opt => opt.elements.length <= 1).map(opt => (
                  <Box sx={{ width: 80 }} key={opt.letter}>
                    <NumberField
                      label={opt.letter == "～" ? "小文字伸" : opt.letter}
                      value={opt.weight}
                      variant="outlined"
                      size="small"
                      onChange={(e) => changeOption(opt.letter, Math.max(Number(e.target.value), 0))}
                      fullWidth
                      sx={{ backgroundColor: opt.weight != defaultOptions.find((o) => o.letter == opt.letter)?.weight ? "#ffc" : "transparent" }}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
            <Typography variant="body2" sx={{ mt: 3 }}>合計：{options.reduce((sum, opt) => sum + (easyMode && opt.minor ? 0 : opt.weight), 0)}</Typography>
          </AccordionDetails>
        </Accordion>
      </Grid>
      <Grid size={12} sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Box sx={{ display: "flex", gap: 3 }}>
          <Box sx={{ width: 150 }}>
            <Typography variant="subtitle2">
              1ブロックの文字(音)数
            </Typography>
            <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
              <NumberField
                value={lettersFrom}
                variant="outlined"
                size="small"
                onChange={(e) => onChangeLettersFrom(Math.floor(Math.max(Number(e.target.value), 0)))}
                sx={{ width: 64 }}
              />
              <Typography variant="subtitle1">
                ～
              </Typography>
              <NumberField
                value={lettersTo}
                variant="outlined"
                size="small"
                onChange={(e) => onChangeLettersTo(Math.floor(Math.max(Number(e.target.value), 0)))}
                sx={{ width: 64 }}
              />
            </Box>
          </Box>
          <Box sx={{ width: 100 }}>
            <Typography variant="subtitle2">
              出力数
            </Typography>
            <NumberField
              value={outputs}
              variant="outlined"
              size="small"
              onChange={(e) => onChangeOutputs(Math.floor(Math.max(Number(e.target.value), 0)))}
              fullWidth
            />
          </Box>
          <Box sx={{ width: 250 }}>
            <Typography variant="subtitle2">
              捕捉したい文字列（正規表現可）
            </Typography>
            <TextField
              value={searchTarget}
              onChange={(e) => onChangeSearchTarget(e.target.value)}
              size="small"
            />
          </Box>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <FormGroup sx={{ ml: 1 }}>
            <FormControlLabel
              control={
                <Checkbox checked={katakana} onClick={() => onChangeKatakana(!katakana)} />
              }
              label="片仮名で表示"
            />
          </FormGroup>
          <FormGroup sx={{ ml: 1 }}>
            <FormControlLabel
              control={
                <Checkbox checked={easyMode} onClick={() => onChangeEasyMode(!easyMode)} />
              }
              label="簡単ペユドチ（一般的な音のみ）"
            />
          </FormGroup>
        </Box>
      </Grid>
      <Grid size={12} sx={{ display: "flex", justifyContent: "center", flexDirection: "column", alignItems: "center" }}>
        <Button
          variant="contained"
          size="large"
          color="success"
          onClick={peyudochi}
          sx={{
            width: 320,
            height: 80,
            fontSize: 40,
            background: rainbowColorString(false),
            "&:hover": { background: rainbowColorString(true), ...animationProps },
            ...animationProps,
          }}
        >
          ペユドチ
        </Button>
        {skipGuard > 0 ? (
          <Typography variant="body1" sx={{ color: "#888", mt: 2, height: 20 }}>
            {skipGuard > 0 && `捕捉したい文字列をスキップしないためのガード：残り${skipGuard}回クリック`}
          </Typography>
        ) : (
          <Box sx={{ height: 20, mt: 2 }} />
        )}
      </Grid>
      <Grid size={12}>
        <Typography variant="h5" sx={{ mb: 2 }}>
          結果
        </Typography>
        <Grid container spacing={1.5}>
          {result.length > 0 ? result.map((res, i) => (
            <Grid size={{ xs: 4, sm: 3, lg: 2 }} key={i}>
              <Typography 
                variant="body1"
                onClick={() => setShare(katakana ? res.katakana : res.hiragana)}
                style={{
                  backgroundColor: isTarget(res) ? "#fcc" : "transparent",
                  width: "fit-content",
                }}
              >
                {katakana ? res.katakana : res.hiragana}
              </Typography>
            </Grid>
          )) : (
            <Typography variant="body1" sx={{ color: "#888", height: 300 }}>
              上の「ペユドチ」ボタンをクリック！
            </Typography>
          )}
        </Grid>
      </Grid>

      {/*
      <Grid size={12}>
        <Typography variant="body1" sx={{ mb: 1 }}>
          気に入った単語をクリックしてシェア！少しいじってもOK！
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <TextField
            size="small"
            variant="outlined"
            value={share}
            onChange={(e) => setShare(e.target.value)}
          />
          <OutBoundLink href={`https://twitter.com/intent/tweet?${shareQuery.toString()}`}>
            <Button
              size="large"
              variant="text"
            >
              Xにシェア
            </Button>
          </OutBoundLink>
        </Box>
      </Grid>
      */}

      <Grid size={12}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          ペユドチとは？
        </Typography>
        <Typography variant="subtitle1">
          「平仮名/片仮名をランダムに出力してオリジナルの固有名詞を作るやつ」の強化版
        </Typography>
        <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
          ランダムに文字列を生成してその中からいい感じの部分を拾ってオリジナルの単語を作るツールです。{"\n"}
          それっぽい単語になりやすいように確率調整したり解釈不能な文字列になりにくいように調整してます。{"\n"}
          <span style={{ textDecoration: "underline" }}><OutBoundLink href="http://www.nicovideo.jp/watch/sm39674066">「フュネッヂャンってペユドチですよね」</OutBoundLink></span>という曲で思いっきりこの方法を使ったのと、毎回「ランダムに文字列生成して単語作るやつ」って言うのもめんどいので「ペユドチ」という言い方になりました。{"\n"}
          詳しいことは<span style={{ textDecoration: "underline" }}><OutBoundLink href="https://note.com/timireno/n/n07602604dacb">こちら(note)</OutBoundLink></span>
        </Typography>
      </Grid>

      <Grid size={12}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          エンドレスペユドチ
        </Typography>
        <EndlessPeyudochi options={options} easyMode={easyMode} katakana={katakana} />
      </Grid>
      <Grid size={12}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          ツール
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column" }}>
          <a href={`${BASE_PATH}/tools/peyudochi_converter`}>
            <Button variant="text">ペユドチ変換・分析ツール</Button>
          </a>
          <a href={`${BASE_PATH}/tools/peyudochi_totalization`}>
            <Button variant="text">ペユドチ集計ツール</Button>
          </a>
        </Box>
      </Grid>
      </>)}
    </Grid>
  );
}

const EndlessPeyudochi = ({
  options,
  easyMode,
  katakana,
}: {
  options: LetterOption[],
  easyMode: boolean,
  katakana: boolean,
}) => {
  const [letters, setLetters] = useState<LetterOption[]>([]);
  const [selectedFrom, setSelectedFrom] = useState<number | null>(null);
  const [selectedTo, setSelectedTo] = useState<number | null>(null);
  const [hoveredOn, setHoveredOn] = useState<number | null>(null);
  const lettersBoxRef = useRef<HTMLDivElement | null>(null);
  const letterBlocksRef = useRef<(HTMLDivElement | null)[]>([]);
  const removedWidthRef = useRef(0);
  const LETTERS_LENGTH = 200;
  const REMOVE_DISTANCE = 150;
  const REMOVE_LENGTH = 2;
  const [copied, setCopied] = useState(false);
  const copiedTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const toRichLetterObj = (letterStr: string) => {
    const obj = options.find((opt) => opt.letter == letterStr);
    if (!obj) throw Error(`LetterOption not found: ${letterStr}`);
    return obj;
  };

  const toDisplayLetter = (letter: LetterOption, prev?: LetterOption) => {
    const hira = replaceTempLetter(letter.letter, prev?.letter || "");
    return katakana ? toKatakana(hira) : hira;
  };

  const renewLetters = () => {
    let newLetters = letters.slice(REMOVE_LENGTH);
    let removedCount = Math.min(letters.length, REMOVE_LENGTH);
    while (newLetters[0] && newLetters[0].notFirst) {
      newLetters = newLetters.slice(1);
      removedCount += 1;
    }
    while (newLetters.length < LETTERS_LENGTH || newLetters[newLetters.length - 1]?.notLast) {
      const pickedLetter = pickLetter(options, newLetters[newLetters.length - 1]?.letter || "", newLetters.length == 0, false, easyMode);
      newLetters.push(toRichLetterObj(pickedLetter));
    }

    if ((selectedFrom !== null && selectedFrom < removedCount) || (selectedTo !== null && selectedTo < removedCount)) {
      setSelectedFrom(null);
      setSelectedTo(null);
    } else {
      setSelectedFrom(selectedFrom !== null ? selectedFrom - removedCount : null);
      setSelectedTo(selectedTo !== null ? selectedTo - removedCount : null);
    }

    removedWidthRef.current = letterBlocksRef.current.slice(0, removedCount).reduce((sum, el) => sum + (el?.getBoundingClientRect().width || 0), 0);
    setLetters(newLetters);
  };

  useEffect(() => {
    renewLetters();
  }, []);

  useLayoutEffect(() => {
    if (lettersBoxRef.current) lettersBoxRef.current.scrollBy({ left: -removedWidthRef.current });
  }, [letters]);

  const onScroll = (e: React.UIEvent) => {
    const el = e.currentTarget;
    if (letterBlocksRef.current[REMOVE_DISTANCE] && el.scrollLeft > letterBlocksRef.current[REMOVE_DISTANCE].offsetLeft) {
      renewLetters();
    }
  };

  const onClickLetter = (index: number) => {
    const clickedIndex = index;
    if (selectedFrom !== null && selectedTo === null) {
      if (index <= selectedFrom) {
        setSelectedFrom(null);
        setSelectedTo(null);
        return;
      }
      while (index > 0 && letters[index].notLast) {
        index += 1;
      }
      setSelectedTo(index);
    } else {
      while (index < letters.length - 1 && letters[index].notFirst) {
        index -= 1;
      }
      setSelectedFrom(index);
      setSelectedTo(null);
      setHoveredOn(clickedIndex);
    }
  };

  const letterBgColor = (index: number) => {
    const SELECTED = "#ffcccc";
    const HOVERED = "#ffeeee";
    const NOT_SELECTED = "transparent";
    if (selectedFrom !== null && selectedTo !== null) {
      return selectedFrom <= index && index <= selectedTo ? SELECTED : NOT_SELECTED;
    } else if (selectedFrom !== null && hoveredOn !== null) {
      return selectedFrom == index ? SELECTED :
        selectedFrom < index && index <= hoveredOn ? HOVERED : NOT_SELECTED;
    } else {
      return NOT_SELECTED;
    }
  };

  const displayLetters = letters.map((l, i) => toDisplayLetter(l, letters[i - 1]));
  const selectedLetters = selectedFrom !== null && selectedTo !== null && selectedFrom < selectedTo ? 
    letters.slice(selectedFrom, selectedTo + 1).map((l, i, ls) => toDisplayLetter(l, ls[i - 1])).join("") : "";

  const onClickCopy = async () => {
    await navigator.clipboard.writeText(selectedLetters);
    setCopied(true);
    copiedTimeoutRef.current = setTimeout(() => setCopied(false), 3000);
  };

  useEffect(() => {
    if (copiedTimeoutRef.current) clearTimeout(copiedTimeoutRef.current);
    setCopied(false);
  }, [selectedFrom, selectedTo]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div
        ref={lettersBoxRef}
        style={{ width: 600, display: "flex", overflowX: "scroll", overflowY: "hidden", padding: "32px 0" }}
        onScroll={onScroll}
        onWheel={(e) => { e.currentTarget.scrollBy({ left: e.deltaY, behavior: "smooth" }); }}
      >
        {letters.map((l, i) => (
          <div
            key={`${i}`}
            ref={(el) => { letterBlocksRef.current[i] = el; }}
            style={{ backgroundColor: letterBgColor(i), whiteSpace: "nowrap", fontSize: 18, userSelect: "none" }}
            onClick={() => onClickLetter(i)}
            onMouseEnter={() => setHoveredOn(i)}
          >
            {displayLetters[i]}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 4, alignItems: "center", height: 30 }}>
        <div>{selectedLetters}</div>
        {selectedLetters && <CopyAll style={{ color: "#888", cursor: "pointer" }} onClick={onClickCopy} />}
        {selectedLetters && copied && <div style={{ fontSize: 10, color: "#4b4", backgroundColor: "#dfd", padding: "2px 5px", borderRadius: 5 }}>コピーしました</div>}
      </div>
    </div>
  );
};