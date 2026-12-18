import { useEffect, useRef, useState } from 'react';
import { HelpContent } from '../data/calculatorConfig';

interface SectionHeaderProps {
  title: string;
  help: HelpContent;
  id?: string;
}

export function SectionHeader({ title, help, id }: SectionHeaderProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className="section-header" ref={wrapperRef}>
      <h2 id={id} className="section-title">
        {title}
      </h2>
      <div className="help-wrapper">
        <button
          type="button"
          className={`help-button${open ? ' help-button--open' : ''}`}
          aria-label={`Help for ${help.title}`}
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          ?
        </button>
        {open && (
          <div className="help-popover" role="dialog" aria-label={`${help.title} information`}>
            <div className="help-popover-header">
              <strong className="help-popover-title">{help.title}</strong>
              <button
                type="button"
                className="help-popover-close"
                aria-label="Close help"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </div>
            <p className="help-popover-body">{help.body}</p>
          </div>
        )}
      </div>
    </div>
  );
}
