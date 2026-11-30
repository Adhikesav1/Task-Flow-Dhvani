import { useState, useEffect } from 'react';

//400ms delay
const useDebounce = (value, delay = 400) => {
  //initiate debouncevalue and functions
  const [debouncedValue, setDebouncedValue] = useState(value);

  //runs every single keystroke
  useEffect(() => {
    //arrow function to set value and delay 
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    
    //to clear the old timeout values
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;