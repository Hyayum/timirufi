import { useEffect, useRef, useState } from "react";
import Head from "next/head";
import { useSearchParams } from "next/navigation";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  FormGroup,
  Grid2 as Grid,
  Typography
} from "@mui/material";
import { Download } from "@mui/icons-material";
import { MusicDbData } from "@/common/music/model";
import { getSoundUrl } from "@/common/music/utils";
import { Niconico } from "@/component/icons";
import AudioPlayer from "@/component/AudioPlayer";
import HoverPopper from "@/component/HoverPopper";
import OutboundLink from "@/component/OutboundLink";
import { useMusicList } from "@/hook/useMusicList";


export default function Timillery() {
  const { musicList, loading } = useMusicList();
  const timilleryList = musicList.filter((music) => music.showAtTm).sort((m1, m2) => m2.number - m1.number);
  const flags = timilleryList.reduce((acc, music) => (
    { ...acc, [music.number]: false }
  ), {} as { [k: number]: boolean });
  const searchParams = useSearchParams();
  const [playFlags, setPlayFlags] = useState(flags);
  const [continuous, setContinuous] = useState(false);
  const [focused, setFocused] = useState(-1);

  useEffect(() => {
    const param = searchParams.get("id");
    if (param && !loading) {
      setFocused(Number(param));
      const element = document.getElementById(param);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [loading]);

  const handleChangeFlag = (n: number) => {
    const flag = !playFlags[n];
    if (flag) {
      const flags = timilleryList.reduce((acc, music) => (
        { ...acc, [music.number]: music.number == n }
      ), {} as { [k: number]: boolean });;
      setPlayFlags(flags);
    } else {
      playFlags[n] = flag;
      setPlayFlags({...playFlags});
    }
  };

  const handlePlayEnded = (n: number) => {
    if (!continuous) return;
    const playerIds = Object.entries(playFlags).reduce((acc, [num, flag]) => [...acc, Number(num)], [] as number[]);
    const nextId = playerIds[playerIds.indexOf(n) - 1];
    if (nextId) {
      handleChangeFlag(nextId);
    }
  };

  return (
    <Grid container spacing={5} sx={{ p: 5, pb: 10, minWidth: 580 }}>
      <Head>
        <title>てぃみらりー（BGM置き場）</title>
      </Head>
      <Grid size={12}>
        <Typography variant="h4" sx={{ textAlign: "center" }}>
          てぃみらりー
        </Typography>
      </Grid>
      <Grid size={12}>
        <Typography variant="h5" sx={{ mb: 1 }}>
          概要
        </Typography>
        <Typography variant="body2">
          オリジナルのインスト曲を中心に掲載しています。BGMとしても使えます。(ほとんどBGM用には作ってないけど)
        </Typography>
      </Grid>
      <Grid size={12}>
        <FormGroup sx={{ mb: 1 }}>
          <FormControlLabel
            control={
              <Checkbox checked={continuous} onClick={() => setContinuous(!continuous)} />
            }
            label="連続再生"
          />
        </FormGroup>
        <Grid container spacing={2}>
          {!loading ? timilleryList.map((music) => (
            <Grid size={12} key={music.number}>
              <TimilleryPlayer
                music={music}
                playing={playFlags[music.number]}
                onClick={() => handleChangeFlag(music.number)}
                onEnded={() => handlePlayEnded(music.number)}
                focused={focused == music.number}
              />
              <Divider sx={{ mt: 1 }} />
            </Grid>
          )) : (
            <Typography variant="subtitle1" sx={{ mt: 2 }}>
              Loading...
            </Typography>
          )}
        </Grid>
      </Grid>
    </Grid>
  );
}

const TimilleryPlayer = ({
  music,
  playing,
  onClick,
  onEnded,
  focused,
}: {
  music: MusicDbData;
  playing: boolean;
  onClick: () => void;
  onEnded: () => void;
  focused: boolean;
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(0); // button位置表示用
  const [refreshFlag, setRefreshFlag] = useState(0);

  const setCurrentTime = (param: string) => {
    const [m, s] = param.split(":");
    const seconds = Number(m) * 60 + Number(s);
    if (audioRef.current) {
      audioRef.current.currentTime = seconds;
      setTime(seconds);
      setRefreshFlag(prev => prev + 1);
    }
  };

  const onChangeTime = (seconds: number) => {
    setTime(seconds);
  };

  return (
    <Grid container id={String(music.number)} spacing={1} sx={{ px: 4, pb: 2, bgcolor: focused ? "#f0fffb" : "#fff", borderRadius: 2 }}>
      <Grid size={12}>
        <HoverPopper text={music.titlePronounce} placement="bottom-start">
          <Typography variant="h6">
            {music.title}
          </Typography>
        </HoverPopper>
      </Grid>
      <Grid size={12}>
        <Chip label={music.length} size="small" sx={{ mr: 1 }} />
        <Chip label={`BPM ${music.bpm}`} size="small" />
      </Grid>
      <Grid size={12}>
        <TextWithButton
          text={music.tmDescription}
          onClick={(param) => setCurrentTime(param)}
          currentTime={time}
        />
      </Grid>
      <Grid size={12}>
        <AudioPlayer
          src={getSoundUrl(music.number, "timillery")}
          playing={playing}
          onClick={onClick}
          onEnded={onEnded}
          onChangeTime={onChangeTime}
          width={400}
          refreshFlag={refreshFlag}
          ref={audioRef}
        />
      </Grid>
      <Grid size={12} sx={{ display: "flex", gap: 2 }}>
        <OutboundLink href={getSoundUrl(music.number, "timillery")}>
          <Button variant="text" startIcon={<Download />}>
            直接DL
          </Button>
        </OutboundLink>
        {music.commonsUrl && (
          <OutboundLink href={music.commonsUrl}>
            <Button variant="text" startIcon={<Niconico />}>
              ニコニ・コモンズ
            </Button>
          </OutboundLink>
        )}
      </Grid>
    </Grid>
  );
};

const TextWithButton = ({
  text,
  onClick,
  currentTime,
}: {
  text: string;
  onClick: (param: string) => void;
  currentTime: number;
}) => {
  // /-(time)--(label)-/
  const parts = text.replace("<br>", "\n").split(/(\/\-.+?\-\-.+?\-\/)/);
  const buttonParts = parts.map(part => {
    const match = part.match(/\/\-(.*?)\-\-(.*?)\-\//);
    if (!match) return;
    const [m, s] = match[1].split(":");
    const seconds = Number(m) * 60 + Number(s);
    return {
      timeString: match[1],
      seconds,
      label: match[2],
    };
  }).filter(v => v);
  const currentButton = buttonParts.filter(b => b!.seconds <= currentTime).sort((a, b) => b!.seconds - a!.seconds)[0];
  return (
    <Box sx={{ whiteSpace: "pre-wrap" }}>
      {parts.map((part, i) => {
        const match = part.match(/\/\-(.*?)\-\-(.*?)\-\//);
        return (part && (match ? (
          <Button
            key={i}
            variant={currentButton?.timeString == match[1] ? "contained" : "outlined"}
            size="small"
            color="success"
            onClick={() => onClick(match[1] || "")}
            sx={{
              mx: 0.5,
              "&.MuiButtonBase-root": {
                minWidth: 30,
                lineHeight: 1,
                minHeight: 25,
              },
            }}
          >
            {match[2]}
          </Button>
        ) : (
          <Typography key={i} variant="body2" sx={{ lineHeight: 1, mt: 1 }}>
            {part}
          </Typography>
        )));
      })}
    </Box>
  );
};