import { useEffect, useState } from "react";
import { getUserAsync } from "xpo-device";

export function useGamertag() {
  const [gamertag, setGamertag] = useState<string | null>(null);

  useEffect(() => {
    getUserAsync(0).then((user) => setGamertag(user.gamertag));
  }, []);

  return gamertag;
}
