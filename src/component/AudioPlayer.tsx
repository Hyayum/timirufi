import { useRef, useEffect, useState } from "react";
import { autocompleteClasses, Box, CircularProgress, IconButton, LinearProgress } from "@mui/material";
import { PlayArrow, Pause } from "@mui/icons-material";

type Props = {
  src: string;
  playing: boolean;
  onClick: () => void;
  onEnded: () => void;
  onChangeTime?: (time: number) => void;
  width?: number;
  refreshFlag?: number;
  ref?: React.RefObject<HTMLAudioElement | null>;
};

const AudioPlayer = ({ src, playing, onClick, onEnded, onChangeTime, width = 80, refreshFlag, ref }: Props) => {
  const _audioRef = useRef<HTMLAudioElement>(null);
  const audioRef = ref || _audioRef;
  const progressBarRef = useRef<HTMLElement>(null);
  const playingRef = useRef(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleEnded = () => {
    onClick();
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
    onEnded();
  };

  const handleClickProgress = (e: React.MouseEvent) => {
    const clickedX = e.clientX;
    const elementX = progressBarRef.current?.getBoundingClientRect().left || 0;
    const x = clickedX - elementX;
    const time = (audioRef.current?.duration || 0) * x / width;
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  useEffect(() => {
    if (playing) {
      setLoading(true);
      audioRef.current?.play().then(() => setLoading(false));
    } else {
      audioRef.current?.pause();
    }
    playingRef.current = playing;
    setCurrentTime(audioRef.current?.currentTime || 0);
  }, [playing]);

  useEffect(() => {
    setInterval(() => {
      if (playingRef.current) {
        setCurrentTime(audioRef.current?.currentTime || 0);
      }
    }, 500);
  }, []);

  useEffect(() => {
    onChangeTime && onChangeTime(currentTime);
  }, [currentTime]);

  useEffect(() => {
    if (audioRef.current?.duration) {
      setCurrentTime(audioRef.current?.currentTime || 0);
    }
  }, [refreshFlag]);

  return (
    <>
      <audio
        src={src}
        preload="none"
        ref={audioRef}
        style={{ display: "none" }}
        onEnded={handleEnded}
      />
      <Box sx={{ display: "flex" }}>
        <Box sx={{ ml: -2, width: 35 }}>
          <IconButton onClick={() => {if (!loading) onClick();}}>
            <>
              {loading ? (
                <CircularProgress size={20} />
              ) : playing ? (
                <Pause />
              ) : (
                <PlayArrow />
              )}
            </>
          </IconButton>
        </Box>
        <Box ref={progressBarRef}>
          <LinearProgress
            variant="determinate"
            value={100 * currentTime / (audioRef.current?.duration || Infinity)}
            sx={{ width: width, height: 8, mt: 2 }}
            onClick={handleClickProgress}
          />
        </Box>
      </Box>
    </>
  );
};

export default AudioPlayer;