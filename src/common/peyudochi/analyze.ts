import { type Letter, type LetterOption, getVowelFromString, defaultOptions } from "./letters";
import { toHiragana } from "./util";

const getVowel = (letter: Letter) => {
  if (letter.elements.length == 0) return "";
  const last = letter.elements[letter.elements.length - 1];
  if (["a", "i", "u", "e", "o"].includes(last)) return last;
  return "";
};

export const parseLetters = (input: string) => {
  let leftString = toHiragana(input).replaceAll("ゎ", "ぁ");
  const parsed: Letter[] = [];
  const pushLetter = (opt?: LetterOption) => {
    if (!opt) return;
    const { letter, elements, weak } = opt;
    parsed.push({ letter, elements, weak });
  };
  while (leftString) {
    const prev = parsed.length > 0 ? parsed[parsed.length - 1] : null;
    if (["ぁ", "ぃ", "ぅ", "ぇ", "ぉ"].includes(leftString[0]) && prev && getVowel(prev) == getVowelFromString(leftString[0])) {
      pushLetter(defaultOptions.find(opt => opt.letter == "～"));
      leftString = leftString.slice(1);
      continue
    }
    let found = false
    for (const opt of defaultOptions.sort((a, b) => b.letter.length - a.letter.length)) {
      if (leftString.startsWith(opt.letter)) {
        pushLetter(opt);
        leftString = leftString.slice(opt.letter.length);
        found = true;
        break
      }
    }
    if (!found) {
      throw Error("parse failed");
    }
  }
  return parsed;
};

const TREMA = "\u0308";
const CIRCUMFLEX = "\u0302";
const GRAVE = "\u0300";
const MACRON = "\u0304";

const shortConsonants = { "sh": "x", "ch": "q", "dj": "ď", "ts": "c", "dz": "đ", "ry": "l" };

const endsWithVowel = (current: string) => {
  if (!current) return false;
  const markRemoved = current.replace(new RegExp(`${TREMA}$`), "").replace(new RegExp(`${CIRCUMFLEX}$`), "").replace(new RegExp(`${MACRON}$`), ""); // 小文字母音(異)後は切れる扱い
  return ["a", "i", "u", "e", "o"].includes(markRemoved[markRemoved.length - 1]);
};

const hasConsonant = (letter: Letter) => {
  return letter.elements.length >= 2 && !!letter.elements[0];
};

export const toAlphabet = (parsed: Letter[], useShortConsonant: boolean) => {
  let result = "";
  for (const [i, letter] of parsed.entries()) {
    const prev = i > 0 ? parsed[i - 1] : null;
    const next = i < parsed.length - 1 ? parsed[i + 1] : null;

    // 伸ばし
    if (letter.letter == "ー") {
      if (result.endsWith(TREMA)) {
        if (i >= 2 && parsed[i - 2].letter == "ん") {
          result = result.replace(new RegExp(`${TREMA}$`), CIRCUMFLEX);
        } else {
          result = result.replace(new RegExp(`${TREMA}$`), MACRON);
        }
      } else if (prev && prev.letter == "～") {
        result = result.slice(0, -1) + MACRON + result[result.length - 1];
      } else {
        result += MACRON;
      }
      continue
    }
    // 小文字母音(同)
    if (letter.letter == "～") {
      if (!prev) continue;
      result += getVowel(prev);
      continue
    }
    // っ
    if (letter.letter == "っ") {
      if (!next || next.elements.length == 0) continue;
      result += next.elements[0] == "g" ? "k" : 
        next.elements[0] == "z" ? "s" : 
        next.elements[0] == "j" || next.elements[0] == "sh" ? (useShortConsonant ? "x" : "s") : 
        next.elements[0][0] == "d" || next.elements[0] == "ch" ? "t" : 
        next.elements[0] == "b" ? "p" : 
        next.elements[0] == "v" ? "f" : 
        next.elements[0] == "r" ? "l" :
        next.elements[0][0] || "";
      continue
    }
    // ん
    if (letter.letter == "ん") {
      result += "n";
      continue
    }
    
    let toAdd = letter.elements.join("");
    // 小文字母音(異)
    if (letter.weak) {
      result += toAdd + GRAVE;
      continue;
    }

    // あやわ
    if (letter.elements[0] == "") {
      // 同じ母音の大文字あ行
      if (prev && letter.elements.length == 2 && (getVowel(prev) == getVowel(letter) || (i >= 2 && ["ー", "～"].includes(prev.letter) && getVowel(parsed[i - 2]) == getVowel(letter)))) {
        toAdd += TREMA;
      }
      // ん後のあ(+やわ)行
      if (prev && prev.letter == "ん") {
        toAdd = toAdd[0] + TREMA + toAdd.slice(1);
      }
      result += toAdd;
      continue
    }

    // u省略
    if (letter.letter == "す") {
      const conditions = [
        endsWithVowel(result),
        !next || ["k", "g", "t", "d", "ch", "dj", "ts", "dz", "p", "b"].includes(next.elements[0]), // 末尾 or 特定子音前
        !(next && ["k", "g"].includes(next.elements[0]) && next.elements[1] == "w" ), // kw/gw前以外
        !(next && next.letter == "ず" && i == parsed.length - 2), // suz$優先
      ];
      if (conditions.every(c => c)) {
        toAdd = "s";
      }
      result += toAdd;
      continue
    }
    if (letter.letter == "ず") {
      const conditions = [
        endsWithVowel(result),
        !next || ["k", "g", "s", "z", "sh", "j", "t", "d", "ch", "dj", "ts", "dz", "p", "b"].includes(next.elements[0]), // 末尾 or 特定子音前
        !(next && ["k", "g"].includes(next.elements[0]) && next.elements[1] == "w" ), // kw/gw前以外
        !(next && next.letter == "す" && i == parsed.length - 2), // zus$優先
      ];
      if (conditions.every(c => c)) {
        toAdd = "z";
      }
      result += toAdd
      continue
    }
    if (letter.letter == "る") {
      if (endsWithVowel(result)) {
        if (!next || ["k", "g", "t", "d", "n", "p", "b", "m"].includes(next.elements[0])) {
          toAdd = "l";
        } else if (hasConsonant(next) && (next.letter != "る" || i != parsed.length - 2)) { // rul$優先
          toAdd = "r";
        }
      }
      result += toAdd
      continue
    }
    if (letter.letter == "ふ") {
      const conditions = [
        endsWithVowel(result),
        !next || ["k", "g", "t", "d", "p", "b"].includes(next.elements[0]), // 末尾 or 特定子音前
        !(next && ["k", "g"].includes(next.elements[0]) && next.elements[1] == "w" ), // kw/gw前以外
      ];
      if (conditions.every(c => c)) {
        toAdd = "f";
      }
      result += toAdd
      continue
    }
    if (letter.letter == "ゔ") {
      const conditions = [
        endsWithVowel(result),
        !next || ["k", "g", "t", "d", "p", "b", "f", "m"].includes(next.elements[0]), // 末尾 or 特定子音前
        !(next && ["k", "g"].includes(next.elements[0]) && next.elements[1] == "w" ), // kw/gw前以外
        !(next && next.letter == "ふ" && i == parsed.length - 2), // vuf$優先
      ];
      if (conditions.every(c => c)) {
        toAdd = "v";
      }
      result += toAdd
      continue
    }
    if (letter.letter == "む") {
      const conditions = [
        endsWithVowel(result),
        !next || ["p", "b", "m"].includes(next.elements[0]), // 末尾 or 特定子音前
        !(next && next.letter == "む" && i == parsed.length - 2), // mum$優先
      ];
      if (conditions.every(c => c)) {
        toAdd = "m";
      }
      result += toAdd
      continue
    }
    if (letter.letter == "しゅ") {
      const conditions = [
        endsWithVowel(result),
        !next, // 末尾
        prev && ["a", "u", "o"].includes(getVowel(prev)), // auo後
      ];
      if (conditions.every(c => c)) {
        toAdd = "sh";
      }
      result += toAdd
      continue
    }
    if (["く", "とぅ", "ぷ", "つ"].includes(letter.letter)) {
      const conditions = [
        endsWithVowel(result),
        !next, // 末尾
      ];
      if (conditions.every(c => c)) {
        toAdd = toAdd.replace(/u$/, "");
      }
      result += toAdd
      continue
    }
    result += toAdd;
  }
  if (useShortConsonant) {
    for (const [from, to] of Object.entries(shortConsonants)) {
      result = result.replaceAll(from, to);
    }
  }
  return result ? (result[0].toUpperCase() + result.slice(1)).normalize("NFC") : "";
};

export const toRhythm = (parsed: Letter[]) => {
  const vowelLevel = ["i", "u", "e", "o", "a"];
  const STRONG = "1";
  const WEAK = "0";
  const result: string[] = [];
  for (const [i, letter] of parsed.entries()) {
    const prev = i > 0 ? parsed[i - 1] : null;
    if (i == 0) {
      result.push(STRONG);
      continue;
    }
    if (letter.weak || letter.elements.length == 0) {
      result.push(WEAK);
      continue;
    }
    if (letter.elements[0] == "" && letter.elements.length == 2) {
      const prevVowel = prev ? getVowel(prev) : "";
      if (prevVowel && vowelLevel.indexOf(prevVowel) > vowelLevel.indexOf(getVowel(letter))) {
        result.push(WEAK);
      } else {
        result.push(STRONG);
      }
      continue;
    }
    result.push(STRONG);
  }
  return result.join("");
};

export const countMora = (parsed: Letter[]) => {
  return parsed.length > 0 ? String(parsed.length) : "";
};

export const toVowel = (parsed: Letter[]) => {
  return parsed.filter(l => l.elements.length > 0)
    .map(l => l.elements[l.elements.length - 1])
    .map(v => defaultOptions.find(opt => opt.elements[0] == "" && opt.elements[1] == v)?.letter || "")
    .join("");
};

export const simplify = (parsed: Letter[]) => {
  const result = [];
  for (const [i, letter] of parsed.entries()) {
    const prev = i > 0 ? parsed[i - 1] : null;
    if (letter.elements.length == 0) continue;
    if (prev && letter.elements[0] == "" && letter.elements.length == 2 && getVowel(prev) == getVowel(letter)) {
      const prevVowel = getVowel(prev);
      const currentVowel = getVowel(letter);
      if (prevVowel == currentVowel || (prevVowel == "e" && currentVowel == "i") || (prevVowel == "o" && currentVowel == "u")) {
        continue;
      }
    }
    let elements = letter.elements[0] == "" ? letter.elements : letter.elements.filter(e => e != "y" && e != "w");
    if (elements.length == 1) { // 小文字母音(異)
      elements = ["", ...elements];
    }
    elements = [
      elements[0] == "v" ? "b" : 
        elements[0] == "dj" ? "j" : 
        elements[0] == "dz" ? "z" : elements[0],
      ...elements.slice(1),
    ];
    if (elements.join("") == "si") { elements = ["sh", "i"] }
    if (elements.join("") == "zi") { elements = ["j", "i"] }
    if (elements.join("") == "hu") { elements = ["f", "u"] }
    const found = defaultOptions.find(opt => opt.elements.length == elements.length && opt.elements.every((e, i) => e == elements[i]));
    if (!found) throw Error("converted letter not found");
    result.push(found);
  }
  return result.map(l => l.letter).join("");
};
