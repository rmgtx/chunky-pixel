'use client';
import {useLayoutEffect, useRef, type ComponentPropsWithoutRef} from 'react';

// The standalone page includes the same picker as the Foundations reference.
declare function enhancePicker(select: HTMLSelectElement): () => void;

type Props = ComponentPropsWithoutRef<'select'> & {'aria-label': string};

export default function Picker(props: Props) {
  const element = useRef<HTMLSelectElement>(null);
  useLayoutEffect(() => enhancePicker(element.current!), []);
  // Changes from the seat map, show navigation or browser history also update
  // the controlled select. Synchronize the trigger before the next paint.
  useLayoutEffect(() => {
    element.current!.dispatchEvent(new CustomEvent('cp-sync', {bubbles:true}));
  });
  return <select {...props} ref={element}/>;
}
