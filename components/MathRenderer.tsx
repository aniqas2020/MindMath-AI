
import React, { useEffect, useRef } from 'react';

interface MathRendererProps {
  content: string;
  displayMode?: boolean;
}

declare const katex: any;

const MathRenderer: React.FC<MathRendererProps> = ({ content, displayMode = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current && typeof katex !== 'undefined') {
      try {
        // Simple regex to extract content from $...$ or $$...$$
        const mathContent = content.replace(/^\$\$|\$\$$/g, '').replace(/^\$|\$$/g, '');
        katex.render(mathContent, containerRef.current, {
          throwOnError: false,
          displayMode: displayMode
        });
      } catch (e) {
        containerRef.current.innerText = content;
      }
    }
  }, [content, displayMode]);

  return <div ref={containerRef} className="math-container inline-block" />;
};

export default MathRenderer;
