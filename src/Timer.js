import { useEffect, useRef, useState } from 'react';

export function useCountdown(totalMs = 10000, tickMs = 1000, autostart = true) {
  const [remaining, setRemaining] = useState(totalMs);   //default 10 seconds
  const intervalRef = useRef(null);                 //interval ID/start time  store IDs across renders
  const startTimeRef = useRef(null);                ///sets interval to null for checks if already in processs later

  const stop = () => {
    if (intervalRef.current) {                                 //if stop is called check if something other then null as reference(running) 
      clearInterval(intervalRef.current);                      //clear and set back to null
      intervalRef.current = null;
    }
  };

  const start = () => {
    if (intervalRef.current) return;        // already running
    startTimeRef.current = Date.now();      //set the ref for start time
    setRemaining(totalMs);                  //places in total time 
    intervalRef.current = setInterval(() => {             //passes a function as argument 1 - current time against start reference
      const elapsed = Date.now() - startTimeRef.current;  
      const next = Math.max(0, totalMs - elapsed);        //max ensures we never go into the negative 0 will be the minimum should time go too low
      setRemaining(next);                       //sets remaing to the amound of time we have left
      if (next <= 0) stop();                    //shut it down when times up
    }, tickMs);                                 //argument 2 is interval between checks  
  };

  const reset = () => {                         
    stop();                                   //call stop function 
    setRemaining(totalMs);                    //set the ms back 
  };

  useEffect(() => {                               
    if (autostart) start();  //auto starts if the parameter is set true
    return stop; 
  }, [totalMs, tickMs, autostart]);

  return {
    remainingMs: remaining,
    seconds: Math.ceil(remaining / 1000), //give me the real seconds
    //isRunning: !!intervalRef.current,
    start,
    stop,
    reset,
  };
}
