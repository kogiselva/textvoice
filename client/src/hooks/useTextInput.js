import { useEffect, useState } from 'react';
import { MAX_TEXT_LENGTH, getTextMetrics } from '../utils/textMetrics';

export { MAX_TEXT_LENGTH, getTextMetrics };

/**
 * Custom hook to manage TTS text input, live counters, validation, copy, and clear actions.
 */
export function useTextInput(maxLength = MAX_TEXT_LENGTH) {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const [notification, setNotification] = useState(null);

  const metrics = getTextMetrics(text, maxLength);

  // Reset the "Copied" feedback state automatically after 2 seconds
  useEffect(() => {
    if (!copied) return undefined;

    const timer = setTimeout(() => {
      setCopied(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [copied]);

  const handleTextChange = (event) => {
    const incomingText = event.target.value;

    if (incomingText.length > maxLength) {
      setText(incomingText.slice(0, maxLength));
      setNotification({
        variant: 'warning',
        title: 'Character Limit Reached',
        message: `Maximum limit is ${maxLength.toLocaleString()} characters. Extra characters were trimmed.`,
      });
      return;
    }

    setText(incomingText);

    if (notification?.variant === 'warning' || notification?.variant === 'error') {
      setNotification(null);
    }
  };

  const handleCopy = async () => {
    if (metrics.isEmpty) {
      setNotification({
        variant: 'warning',
        title: 'Nothing to Copy',
        message: 'Please enter some text before copying.',
      });
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setNotification({
        variant: 'success',
        title: 'Copied',
        message: 'Text copied to your clipboard.',
      });
    } catch {
      setNotification({
        variant: 'error',
        title: 'Copy Failed',
        message: 'Unable to access the clipboard. Please copy the text manually.',
      });
    }
  };

  const handleClear = () => {
    setText('');
    setCopied(false);
    setNotification(null);
  };

  return {
    text,
    maxLength,
    copied,
    notification,
    setNotification,
    ...metrics,
    handleTextChange,
    handleCopy,
    handleClear,
  };
}
