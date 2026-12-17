// TODO: inferred from build; newly authored accessible native dialog lifecycle.
import {useEffect,useRef} from 'react';
export function useDialog(open){const ref=useRef(null);useEffect(()=>{const dialog=ref.current;if(!dialog)return;if(open&&!dialog.open)dialog.showModal();if(!open&&dialog.open)dialog.close();return()=>{if(dialog.open)dialog.close()}},[open]);return ref}
