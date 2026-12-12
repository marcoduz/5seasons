// src/components/SearchSelect/index.tsx
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import './searchSelect.css';

export interface SearchSelectOption {
  value: string;
  label: string;
  /** Texto secundário opcional exibido abaixo do label */
  description?: string;
  /** Termos extras usados apenas na filtragem da busca */
  keywords?: string;
  /** Conteúdo opcional à direita (ex: bolinhas de cor da paleta, badges, preço) */
  rightContent?: ReactNode;
  disabled?: boolean;
}

export interface SearchSelectProps {
  options: SearchSelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  searchable?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  hasError?: boolean;
  id?: string;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
}

function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function SearchSelect({
  options,
  value,
  onChange,
  placeholder = 'Selecione uma opção...',
  searchPlaceholder = 'Pesquisar...',
  emptyMessage = 'Nenhuma opção encontrada.',
  searchable = true,
  clearable = false,
  disabled = false,
  hasError = false,
  id,
  className = '',
  style,
  ariaLabel,
}: SearchSelectProps) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState('');
  const [indiceDestaque, setIndiceDestaque] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const opcaoSelecionada = useMemo(
    () => options.find((opt) => opt.value === value) || null,
    [options, value]
  );

  const opcoesFiltradas = useMemo(() => {
    const termo = normalizarTexto(busca);
    if (!termo) return options;

    return options.filter((opt) => {
      const alvo = normalizarTexto(
        `${opt.label} ${opt.description || ''} ${opt.keywords || ''}`
      );
      return alvo.includes(termo);
    });
  }, [options, busca]);

  // Fecha ao clicar fora
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setAberto(false);
      }
    }

    if (aberto) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [aberto]);

  // Foca o input de busca ao abrir e limpa o termo ao fechar
  useEffect(() => {
    if (aberto) {
      const idxAtual = opcoesFiltradas.findIndex((o) => o.value === value);
      setIndiceDestaque(idxAtual >= 0 ? idxAtual : 0);

      if (searchable) {
        requestAnimationFrame(() => {
          searchInputRef.current?.focus();
        });
      }
    } else {
      setBusca('');
    }
  }, [aberto]);

  // Reseta destaque quando o termo da busca muda
  useEffect(() => {
    setIndiceDestaque(0);
  }, [busca]);

  function selecionarOpcao(opt: SearchSelectOption) {
    if (opt.disabled) return;
    onChange(opt.value);
    setAberto(false);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (disabled) return;

    if (!aberto) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setAberto(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setAberto(false);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndiceDestaque((prev) =>
        opcoesFiltradas.length === 0 ? 0 : (prev + 1) % opcoesFiltradas.length
      );
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndiceDestaque((prev) =>
        opcoesFiltradas.length === 0
          ? 0
          : (prev - 1 + opcoesFiltradas.length) % opcoesFiltradas.length
      );
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const item = opcoesFiltradas[indiceDestaque];
      if (item && !item.disabled) {
        selecionarOpcao(item);
      }
    }
  }

  return (
    <div
      ref={containerRef}
      className={`ss-container ${aberto ? 'is-open' : ''} ${disabled ? 'is-disabled' : ''} ${hasError ? 'has-error' : ''} ${className}`}
      style={style}
    >
      <button
        id={id}
        type="button"
        className="ss-trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-label={ariaLabel}
        onClick={() => !disabled && setAberto((prev) => !prev)}
        onKeyDown={handleKeyDown}
      >
        <span className={`ss-trigger-content ${!opcaoSelecionada ? 'is-placeholder' : ''}`}>
          <span className="ss-trigger-label">
            {opcaoSelecionada ? opcaoSelecionada.label : placeholder}
          </span>
          {opcaoSelecionada?.rightContent && (
            <span className="ss-trigger-right">{opcaoSelecionada.rightContent}</span>
          )}
        </span>

        <span className="ss-trigger-actions">
          {clearable && value && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              className="ss-clear-btn"
              title="Limpar seleção"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
            >
              ×
            </span>
          )}
          <svg
            className="ss-chevron"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </button>

      {aberto && (
        <div className="ss-dropdown" role="listbox">
          {searchable && (
            <div className="ss-search-wrap">
              <svg
                className="ss-search-icon"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                className="ss-search-input"
                placeholder={searchPlaceholder}
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              {busca && (
                <button
                  type="button"
                  className="ss-search-clear"
                  onClick={() => {
                    setBusca('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Limpar busca"
                >
                  ×
                </button>
              )}
            </div>
          )}

          <div className="ss-options-list" ref={listRef}>
            {opcoesFiltradas.length === 0 ? (
              <div className="ss-empty">{emptyMessage}</div>
            ) : (
              opcoesFiltradas.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === indiceDestaque;

                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={opt.disabled}
                    className={`ss-option ${isSelected ? 'is-selected' : ''} ${isHighlighted ? 'is-highlighted' : ''}`}
                    onMouseEnter={() => setIndiceDestaque(idx)}
                    onClick={() => selecionarOpcao(opt)}
                  >
                    <span className="ss-option-texts">
                      <span className="ss-option-label">{opt.label}</span>
                      {opt.description && (
                        <span className="ss-option-desc">{opt.description}</span>
                      )}
                    </span>

                    {opt.rightContent && (
                      <span className="ss-option-right">{opt.rightContent}</span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}