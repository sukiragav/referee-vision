import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router';
import { Search, X, ArrowRight, Video, BookOpen, Users, Tv, Shield, Archive, Sparkles, CornerDownLeft } from 'lucide-react';
import { SEARCH_ITEMS, SearchItem } from '../data/searchData';
import { renderWithOrdinals } from '../utils/renderWithOrdinals';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type FilterCategory = 'ALL' | 'VIDEOS' | 'BOOKS' | 'REFEREES' | 'WEBINARS' | 'COACHES' | 'VAULT';

const FILTER_CATEGORIES: { label: string; value: FilterCategory }[] = [
  { label: 'ALL', value: 'ALL' },
  { label: 'VIDEOS', value: 'VIDEOS' },
  { label: 'REFEREES', value: 'REFEREES' },
  { label: 'BOOKS', value: 'BOOKS' },
  { label: 'WEBINARS', value: 'WEBINARS' },
  { label: 'COACHES', value: 'COACHES' },
  { label: 'VAULT', value: 'VAULT' },
];

const SUGGESTIONS = [
  'Presentations',
  '3PO ADVANCED',
  'Goaltending',
  'Shot Clock',
  '3 Seconds',
  '5 Seconds',
  '8 Seconds',
  'Unsportsmanlike Foul',
  'Cylinder Principle',
  'Travelling',
  '3PO Manual',
  'Mic\'d Up',
  'Signals',
];


// Map search-result IDs to the exact labels rendered on pages when titles differ.
const DOCUMENT_LABELS: Record<string, string> = {
  "book-rule-changes": "OFFICIAL BASKETBALL RULE CHANGES 2026",
  "book-rule-changes-2026": "OFFICIAL BASKETBALL RULE CHANGES 2026",
  "book-rules": "OFFICIAL BASKETBALL RULES 2026",
  "book-interpretations": "OFFICIAL INTERPRETATIONS",
  "book-interpretations-2026": "OFFICIAL INTERPRETATIONS",
  "book-statisticians-manual": "FIBA STATISTICIANS' MANUAL 2024",
  "book-table-officials-manual": "FIBA MANUAL FOR TABLE OFFICIALS",
  "book-table-officials": "FIBA MANUAL FOR TABLE OFFICIALS",
  "pres-goaltending": "GOALTENDING AND INTERFERENCE",
  "pres-shot-clock": "SHOT CLOCK",
  "pres-8-seconds": "8 SECONDS",
  "pres-contact-charge-block": "CONTACT: CHARGE & BLOCK",
  "pres-contact-cylinder": "CONTACT: CYLINDER & VERTICALITY",
  "pres-contact-screening": "CONTACT: SCREENING",
  "pres-contact-lgp": "CONTACT: LGP & GUARDING A PLAYER",
  "pres-paos": "PLAYER IN THE ACT OF SHOOTING",
  "pres-throw-in": "THROW-IN",
  "pres-ball-returned": "BALL RETURNED TO BACKCOURT",
  "pres-dribbling": "DRIBBLING",
  "pres-jumpball-apa": "JUMP BALL AND ALTERNATING POSSESSION",
  "pres-correctable-errors": "CORRECTABLE ERRORS",
  "pres-special-situations": "SPECIAL SITUATIONS",
  "ref-3po-national": "3PO (NATIONAL REFEREE)",
  "ref-2po-national": "2PO (NATIONAL REFEREE)",
  "ref-3po-advanced": "3PO ADVANCED",
  "ref-3po-basic": "3PO BASIC",
  "ref-iot": "INDIVIDUAL OFFICIATING TECHNIQUES",
  "ref-officiatingterminology": "BASIC OFFICIATING TERMINOLOGY",
  "book-commissioners-table": "FIBA MANUAL FOR COMMISSIONERS - TABLE OFFICIALS WORK",
  "book-irs-manual": "IRS MANUAL",
  "book-irs-communication": "IRS - COMMUNICATION GUIDELINES FOR REFEREES",
  "book-uniform-approval": "FIBA UNIFORM APPROVAL GUIDELINES",
  "book-uniforms-men": "FIBA UNIFORMS & ACCESSORIES GUIDELINES - MEN",
  "book-uniforms-women": "FIBA UNIFORMS & ACCESSORIES GUIDELINES - WOMEN",
  "book-scoresheet-5x5": "5X5 SCORESHEET",
  "book-scoresheet-3x3": "3X3 SCORESHEET",
  "book-scoresheet-3x3-mod": "3X3 SCORESHEET - MODIFIED",
  "book-scoresheet-subjunior": "SUB JUNIOR SCORESHEET (for TNBA)",
  "book-scoresheet-youth": "YOUTH & JUNIOR SCORESHEET (for TNBA)",
  "book-equipment-detail": "BASKETBALL EQUIPMENT",
  "book-equipment-guide": "FIBA APPROVED EQUIPMENT GUIDE",
  "book-reg-book1": "FIBA INTERNAL REGULATIONS: BOOK 1 - GENERAL PROVISIONS",
  "book-reg-book2": "FIBA INTERNAL REGULATIONS: BOOK 2 - COMPETITIONS",
  "book-reg-book3": "FIBA INTERNAL REGULATIONS: BOOK 3 - PLAYERS AND OFFICIALS",
  "book-reg-concussion": "FIBA CONCUSSION GUIDELINES 2026",
  "book-reg-venue": "FIBA VENUE RULES",
  "book-reg-safeguarding": "FIBA SAFEGUARDING POLICY",
  "ref-fitness-basic-audio": "FIBA BASIC FITNESS TEST (Audio)",
  "ref-fitness-basic-video": "FIBA BASIC FITNESS TEST (Video)",
  "ref-fitness-yoyo-audio": "FIBA YO YO ELITE FITNESS TEST (Audio)",
  "ref-fitness-yoyo-video": "FIBA YO YO ELITE FITNESS TEST SETUP GUIDELINES (Video)",
  "ref-fitness-basic-v4": "FIBA BASIC FITNESS TEST (Version 4.0)",
  "ref-fitness-yoyo-v2": "FIBA YO YO ELITE FITNESS TEST (Version 2.0 - June 2020)",
  "ref-fitness-decoded": "FIBA FITNESS TESTS - DECODED",
  "ref-training-mobility": "IMPROVE YOUR MOBILITY (June 2024)",
  "ref-training-specific": "IMPROVE YOUR SPECIFIC TRAINING (Version 1.0)",
  "ref-training-manual": "PHYSICAL TRAINING MANUAL (Version 5.0)",
  "ref-training-demands": "PHYSCIAL DEMANDS & PROFILE (Version 1.0)",
  "ref-training-warmup": "IMPROVE YOUR GAME WARMUP & STRETCHING (Version 2.0)",
  "ref-training-jetlag": "IMPROVE YOUR JET LAG (Version 2.0)",
  "ref-training-sleep": "PHYSICAL TRAINING, NUTRITION AND SLEEP DURING SELF-QUARANTINE",
  "coach-manual-basketball": "WABC COACHES MANUAL - BASKETBALL",
  "coach-manual-mini": "WABC COACHES MANUAL - MINI BASKETBALL",
  "coach-manual-level1": "WABC COACHES MANUAL - LEVEL I",
  "coach-manual-level2": "WABC COACHES MANUAL - LEVEL 2",
  "coach-manual-level3": "WABC COACHES MANUAL - LEVEL 3",
  "coach-facilitator-handbook": "WABC FACILITATOR HANDBOOK",
  "coach-workbook": "WABC COACH WORKBOOK",
  "coach-activities-book": "WABC ACTIVITIES BOOK",
  "coach-practice-plans": "WABC PRACTICE PLANS",
  "coach-3x3-players-guide": "WABC 3X3 - PLAYERS GUIDE",
  "coach-book-young-players": "BASKETBALL FOR YOUNG PLAYERS - GUIDELINES FOR COACHES",
  "coach-book-educational-dev": "THE ROLE OF BASKETBALL IN THE EDUCATIONAL DEVELOPMENT OF YOUNGSTERS",
  "coach-book-planning-activities": "PLANNING BASKETBALL ACTIVITIES",
  "coach-book-organising-training": "ORGANISING TRAINING SESSIONS",
  "coach-book-coaching-strategies": "COACHING STRATEGIES FOR TRAINING SESSIONS",
  "coach-book-behaviour-games": "COACHES",
  "coach-book-mini-basketball": "MINI-BASKETBALL",
  "coach-book-13-14-players": "TRAINING SESSIONS WITH 13-14 YEAR-OLD PLAYERS",
  "coach-book-15-18-players": "COACHING 15-18 YEAR OLD PLAYERS",
  "coach-book-fiba-assist-offense": "FIBA ASSIST COACHES OFFENSE",
  "book-curriculum-intro-l1": "INTRODUCTION TO LEVEL 1",
  "book-curriculum-level-1": "REFEREE COURSE - LEVEL 1",
  "book-curriculum-level-2": "REFEREE COURSE - LEVEL 2",
  "book-curriculum-level-3": "REFEREE COURSE - LEVEL 3",
  "book-5x5-qa": "QUESTIONS AND ANSWERS",
  "book-rules-junior-youth-tnba": "JUNIOR & YOUTH BASKETBALL RULES (for TNBA)",
  "book-rules-subjunior-tnba": "SUB JUNIOR BASKETBALL RULES (for TNBA)",
  "book-rules-subjunior-bfi": "SUB JUNIOR BASKETBALL RULES (for BFI)",
  "book-3x3-rules-video": "OFFICIAL RULES OF THE GAME - FIBA 3X3",
  "book-3x3-official-rules": "OFFICIAL 3x3 BASKETBALL RULES",
  "book-3x3-interpretations": "OFFICIAL 3x3 BASKETBALL INTERPRETATIONS",
  "book-3x3-rules-summary": "OFFICIAL 3x3 BASKETBALL RULES SUMMARY",
  "book-3x3-clarification": "FIBA 3x3 OFFICIATING CLARIFICATION",
  "book-3x3-points-of-emphasis": "FIBA 3x3 OFFICIATING POINTS OF EMPHASIS",
  "book-3x3-basics-game-procedures": "3x3 OFFICIATING BASICS - GAME PROCEDURES",
  "book-3x3-basics-rules-interp": "3x3 OFFICIATING BASICS - RULES AND INTERPRETATIONS",
  "book-3x3-equipment-appendix": "FIBA 3x3 EQUIPMENT & SOFTWARE APPENDIX TO OFFICIAL RULES",
  "book-3x3-statisticians-manual": "FIBA 3x3 STATISTICIANS' MANUAL",
  "book-3x3-referee-manual": "FIBA 3x3 REFEREE MANUAL",
  "book-3x3-pool-of-referees": "FIBA 3x3 POOL OF REFEREES",
  "book-3x3-referee-instructors": "REFEREE INSTRUCTORS 3x3",
  "book-3x3-national-team-handbook": "FIBA 3x3 NATIONAL TEAM HANDBOOK",
  "book-3x3-sanctions-catalogue": "ANNEX I TO FIBA 3x3 HANDBOOKS - FEES, FINES AND SANCTION CATALOGUE",
  "book-3x3-classification-3way-tie": "3X3 CLASSIFICATION - 3-WAY TIE",
  "book-wheelchair-iwbf-statutes": "IWBF STATUTES AND INTERNAL REGULATIONS",
  "book-wheelchair-rules-equipment": "OFFICIAL WHEELCHAIR BASKETBALL RULES & EQUIPMENT",
  "book-wheelchair-comments-interpretations": "OFFICIAL COMMENTS & INTERPRETATIONS",
  "book-wheelchair-players-commission": "IWBF PLAYER'S COMMISSION POLICY",
  "book-wheelchair-3x3-rules": "3X3 OFFICIAL WHEELCHAIR BASKETBALL RULES",
  "book-wheelchair-classification-rules": "IWBF PLAYER CLASSIFICATION RULES",
  "book-wheelchair-classification-manual": "IWBF PLAYER CLASSIFICATION MANUAL",
  "book-wheelchair-technical-official-guidelines": "INTERNATIONAL TECHNICAL OFFICIAL GUIDELINES",
  "book-wheelchair-officiating-mechanics": "OFFICIATING MECHANICS: MODIFICATIONS FOR OFFICIATING WHEELCHAIR BASKETBALL",
  "pres-classification-teams": "CLASSIFICATION OF TEAMS",
  "pres-contact-other": "CONTACT: OTHER CONTACTS",
  "pres-control-of-the-ball": "CONTROL OF THE BALL",
  "pres-free-throw-violations": "FREE THROW VIOLATIONS",
  "pres-game-lost-by-default": "GAME LOST BY DEFAULT",
  "pres-game-lost-by-forfeit": "GAME LOST BY FORFEIT",
  "pres-goal-when-made": "GOAL: WHEN MADE & ITS VALUE",
  "pres-status-of-the-ball": "STATUS OF THE BALL",
  "book-reg-general-statutes": "FIBA GENERAL STATUES",
  "book-reg-book1-annex": "FIBA INTERNAL REGULATIONS: BOOK 1 - ANNEX (Equipment)",
  "book-reg-book4": "FIBA INTERNAL REGULATIONS: BOOK 4 - ANTI-DOPING",
  "book-reg-book5": "FIBA INTERNAL REGULATIONS: BOOK 5 - GOVERNINNG THE ZONES",
  "book-reg-book6": "FIBA INTERNAL REGULATIONS: BOOK 6 - 3X3",
  "book-reg-medical-resource": "MEDICAL RESOURCE FOR BASKETBALL TEAM PHYSICIANS",
  "guide-life-cultural-awareness": "CULTURAL AWARENESS",
  "pres-presentation-skills": "PRESENTATION SKILLS",
  "guide-life-professionalism": "PROFESSIONALISM",
  "guide-life-conflict-resolution": "CONFLICT RESOLUTION",
  "guide-life-communication-skills": "COMMUNICATION SKILLS",
  "guide-entourage-agents": "AGENTS",
  "guide-entourage-sponsors": "SPONSORS",
  "guide-entourage-mentors": "PLAYERS' MENTORS",
  "guide-entourage-family": "FAMILY",
  "guide-career-goal-setting": "GOAL SETTING",
  "guide-career-time-management": "TIME MANAGEMENT",
  "guide-career-making-good-choices": "MAKING GOOD CHOICES",
  "guide-career-networking": "NETWORKING",
  "guide-career-education": "EDUCATION",
  "guide-media-interacting": "INTERACTING WITH MEDIA",
  "guide-media-social-media": "SOCIAL MEDIA",
  "guide-integrity-anti-doping": "ANTI-DOPING",
  "guide-integrity-betting": "BETTING AND MATCH FIXING",
  "guide-integrity-abusive-behaviour": "ABUSIVE BEHAVIOUR",
  "guide-integrity-report-breach": "REPORT A BREACH OF INTEGRITY",
  "guide-finance-planning": "FINANCE PLANNING",
  "guide-finance-budgeting": "BUDGETING",
  "guide-finance-gambling": "GAMBLING",
};

const normalizeSearchText = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]/g, '');

let stopActiveHighlight: (() => void) | null = null;

function resolveHighlightContainer(leaf: HTMLElement): HTMLElement {
  // If element is already a badge or pill or wraps one directly
  const badgeDescendant = leaf.querySelector<HTMLElement>('.section-badge-pill, .sub-section-badge-pill');
  if (badgeDescendant) return badgeDescendant;

  if (
    leaf.classList.contains('section-badge-pill') ||
    leaf.classList.contains('sub-section-badge-pill')
  ) {
    return leaf;
  }

  const badgeAncestor = leaf.closest<HTMLElement>('.section-badge-pill, .sub-section-badge-pill');
  if (badgeAncestor) return badgeAncestor;

  const cardAncestor = leaf.closest<HTMLElement>(
    '.doc-row, .guide-card, .cover-card, .video-thumb-card, [class*="card"], [class*="Card"], [class*="quiz"], [class*="Quiz"]'
  );
  if (cardAncestor) return cardAncestor;

  let curr: HTMLElement = leaf;
  let candidate: HTMLElement = leaf;

  for (let i = 0; i < 6 && curr.parentElement && curr.parentElement.tagName !== 'MAIN'; i++) {
    curr = curr.parentElement;

    const computed = window.getComputedStyle(curr);
    const hasAction = Boolean(curr.querySelector('a, button'));

    // Check if curr is a table or list row (DocRow, FitnessRow, WebinarRow, etc.)
    if (
      hasAction &&
      (curr.style.borderBottom ||
        computed.borderBottomWidth !== '0px' ||
        computed.display === 'flex' ||
        computed.display === 'grid')
    ) {
      if (curr.children.length >= 2 || !curr.parentElement || curr.parentElement.tagName === 'MAIN') {
        return curr;
      }
      candidate = curr;
    }

    // Check if curr is a card inside a grid of cards
    const parentComputed = curr.parentElement ? window.getComputedStyle(curr.parentElement) : null;
    if (parentComputed && parentComputed.display === 'grid') {
      if (hasAction || curr.offsetHeight > 40) {
        return curr;
      }
    }
  }

  return candidate;
}

function startSearchHighlight(item: SearchItem) {
  stopActiveHighlight?.();

  const targetUrl = new URL(item.path, window.location.origin);
  const expectedPath = targetUrl.pathname;
  const expectedTab = targetUrl.searchParams.get('tab');
  const expectedSubTab = targetUrl.searchParams.get('subtab') || targetUrl.searchParams.get('sub');

  const isPageOrSectionHub =
    item.badge === 'PAGE' ||
    item.badge === 'HUB' ||
    item.badge === 'SLIDES HUB' ||
    item.id.startsWith('page-') ||
    item.title.toLowerCase().includes('hub');

  const explicitLabel = DOCUMENT_LABELS[item.id];
  const cleanTitle = item.title
    .replace(/\s*\([^)]*\)/g, ' ')
    .replace(/\b(presentation|slides|pdf|document|manual|fiba|video|clips|hub)\b/gi, ' ')
    .trim();

  // Primary targets (the specific item title / label)
  const primaryTargets = Array.from(
    new Set(
      [explicitLabel, item.title, cleanTitle]
        .filter(Boolean)
        .map(normalizeSearchText)
        .filter((t) => t.length >= 4)
    )
  ).sort((a, b) => b.length - a.length);

  // Keyword targets (specific query phrases)
  const keywordTargets = Array.from(
    new Set((item.keywords || []).map(normalizeSearchText).filter((t) => t.length >= 4))
  ).sort((a, b) => b.length - a.length);

  // Fallback targets (tab or subtab names when specific item title not in DOM)
  const fallbackTargets = Array.from(
    new Set([expectedSubTab, expectedTab].filter(Boolean).map(normalizeSearchText).filter((t) => t.length >= 4))
  ).sort((a, b) => b.length - a.length);

  let stopped = false;
  let observer: MutationObserver | null = null;
  let interval: number | undefined;
  let timeout: number | undefined;
  let autoDismissTimer: number | undefined;
  let highlightedElement: HTMLElement | null = null;
  let previousStyles: {
    outline: string;
    outlineOffset: string;
    borderRadius: string;
    background: string;
    boxShadow: string;
    scrollMarginTop: string;
    transition: string;
  } | null = null;

  const cleanup = () => {
    stopped = true;
    observer?.disconnect();
    if (interval !== undefined) window.clearInterval(interval);
    if (timeout !== undefined) window.clearTimeout(timeout);
  };

  stopActiveHighlight = () => {
    cleanup();
    if (autoDismissTimer !== undefined) window.clearTimeout(autoDismissTimer);
    if (highlightedElement && previousStyles) {
      highlightedElement.classList.remove('search-highlight');
      highlightedElement.style.outline = previousStyles.outline;
      highlightedElement.style.outlineOffset = previousStyles.outlineOffset;
      highlightedElement.style.borderRadius = previousStyles.borderRadius;
      highlightedElement.style.background = previousStyles.background;
      highlightedElement.style.boxShadow = previousStyles.boxShadow;
      highlightedElement.style.scrollMarginTop = previousStyles.scrollMarginTop;
      highlightedElement.style.transition = previousStyles.transition;
    }
    highlightedElement = null;
    previousStyles = null;
  };

  const tryHighlight = () => {
    if (stopped) return;

    // Wait until router has reached expected pathname
    if (window.location.pathname !== expectedPath) return;

    // If expected tab is present, wait until tab is active in search params
    if (expectedTab) {
      const curTab = new URLSearchParams(window.location.search).get('tab');
      if (!curTab || curTab.toUpperCase() !== expectedTab.toUpperCase()) return;
    }

    // If expected subtab is present, wait until subtab is active in search params
    if (expectedSubTab) {
      const curSubTab =
        new URLSearchParams(window.location.search).get('subtab') ||
        new URLSearchParams(window.location.search).get('sub');
      if (!curSubTab || curSubTab.toUpperCase() !== expectedSubTab.toUpperCase()) return;
    }

    // Helper: is element in excluded UI zones (navbars, modals, headers, sidebars)
    const isExcluded = (el: HTMLElement) => {
      return el.closest('header, nav, aside, [role="dialog"], .search-modal') !== null;
    };

    // 1. Direct match by id attribute if available (e.g. from SearchHighlight wrapper)
    const directEl = document.querySelector<HTMLElement>(
      `#search-${item.id}, [data-search-id="${item.id}"]`
    );
    if (directEl && !isExcluded(directEl)) {
      highlightTarget(directEl);
      return;
    }

    // 2. Scan main content elements
    const candidates = document.querySelectorAll<HTMLElement>(
      'main *, article *, section *, .page-content *'
    );

    let bestElement: HTMLElement | null = null;
    let bestScore = 0;
    let shortestLen = Infinity;

    for (const el of candidates) {
      if (isExcluded(el)) continue;

      // Skip large containers with many children to target specific rows/cards/text
      if (el.children.length > 3) continue;

      // Skip empty or hidden elements
      if (el.offsetHeight === 0 && el.offsetWidth === 0) continue;

      // Never match section-badge-pill if the user clicked a specific document or resource
      if (
        !isPageOrSectionHub &&
        (el.classList.contains('section-badge-pill') ||
          el.classList.contains('sub-section-badge-pill') ||
          el.querySelector('.section-badge-pill, .sub-section-badge-pill'))
      ) {
        continue;
      }

      const rawText = el.textContent || '';
      const text = normalizeSearchText(rawText);
      if (!text || text.length < 3) continue;

      // 1. Try matching primary targets (document title / explicit label)
      for (const target of primaryTargets) {
        let score = 0;
        if (text === target) {
          score = 1000 + target.length;
        } else if (text.startsWith(target) || target.startsWith(text)) {
          score = 800 + Math.min(text.length, target.length);
        } else if (target.length >= 6 && text.includes(target)) {
          score = 600 + target.length;
        } else if (text.length >= 8 && target.includes(text)) {
          score = 400 + text.length;
        }

        if (score > bestScore || (score === bestScore && score > 0 && text.length < shortestLen)) {
          bestScore = score;
          shortestLen = text.length;
          bestElement = el;
        }
      }

      // 2. If no strong primary match, try keyword targets
      if (bestScore < 400) {
        for (const target of keywordTargets) {
          let score = 0;
          if (text === target) {
            score = 300 + target.length;
          } else if (text.startsWith(target)) {
            score = 250 + target.length;
          } else if (target.length >= 6 && text.includes(target)) {
            score = 200 + target.length;
          }

          if (score > bestScore || (score === bestScore && score > 0 && text.length < shortestLen)) {
            bestScore = score;
            shortestLen = text.length;
            bestElement = el;
          }
        }
      }

      // 3. Fallback to tab/subtab target only if item is explicitly a page or section hub
      if (bestScore === 0 && isPageOrSectionHub) {
        for (const target of fallbackTargets) {
          let score = 0;
          if (text === target) {
            score = 100 + target.length;
          } else if (text.startsWith(target)) {
            score = 80 + target.length;
          }

          if (score > bestScore || (score === bestScore && score > 0 && text.length < shortestLen)) {
            bestScore = score;
            shortestLen = text.length;
            bestElement = el;
          }
        }
      }
    }

    if (!bestElement || bestScore < 40) return;

    // Resolve the best container (row, card, or badge)
    const targetRow = resolveHighlightContainer(bestElement);
    highlightTarget(targetRow);
  };

  const highlightTarget = (targetRow: HTMLElement) => {
    highlightedElement = targetRow;

    const isPill =
      targetRow.classList.contains('section-badge-pill') ||
      targetRow.classList.contains('sub-section-badge-pill') ||
      targetRow.style.borderRadius === '30px' ||
      window.getComputedStyle(targetRow).borderRadius === '30px';

    const borderRadius = isPill ? '30px' : '8px';

    previousStyles = {
      outline: targetRow.style.outline,
      outlineOffset: targetRow.style.outlineOffset,
      borderRadius: targetRow.style.borderRadius,
      background: targetRow.style.background,
      boxShadow: targetRow.style.boxShadow,
      scrollMarginTop: targetRow.style.scrollMarginTop,
      transition: targetRow.style.transition,
    };

    targetRow.classList.add('search-highlight');
    targetRow.style.outline = '3px solid #E8651A';
    targetRow.style.outlineOffset = '4px';
    targetRow.style.borderRadius = borderRadius;
    targetRow.style.background = 'rgba(232, 101, 26, 0.20)';
    targetRow.style.boxShadow = '0 0 25px rgba(232, 101, 26, 0.6)';
    targetRow.style.scrollMarginTop = '140px';
    targetRow.style.transition = 'all 0.3s ease';

    targetRow.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });

    cleanup();

    // Auto-remove highlight after 4.5 seconds
    autoDismissTimer = window.setTimeout(() => {
      stopActiveHighlight?.();
    }, 4500);
  };

  // React renders the new route/tab after navigate() returns
  observer = new MutationObserver(tryHighlight);
  observer.observe(document.body, { childList: true, subtree: true });
  interval = window.setInterval(tryHighlight, 150);
  timeout = window.setTimeout(cleanup, 8000);
  window.setTimeout(tryHighlight, 50);
}


export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<FilterCategory>('ALL');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Global ESC shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Filter & Search logic with token-based matching and relevance ranking
  const filteredItems = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();

    const matches = SEARCH_ITEMS.filter((item) => {
      // Category filter check
      if (selectedFilter !== 'ALL' && item.category !== selectedFilter) {
        return false;
      }

      if (!cleanQuery) return true;

      const titleLower = item.title.toLowerCase();
      const descLower = (item.description || '').toLowerCase();
      const sectionLower = (item.section || '').toLowerCase();
      const keywordsLower = item.keywords.map((k) => k.toLowerCase()).join(' ');
      const allText = `${titleLower} ${descLower} ${sectionLower} ${keywordsLower}`;

      // 1. Direct full match (exact phrase match)
      if (allText.includes(cleanQuery)) return true;

      // 2. Token match: all alphanumeric words must be present
      const tokens = cleanQuery.split(/[^a-z0-9]+/i).filter(Boolean);
      if (tokens.length > 0) {
        return tokens.every((token) => {
          if (allText.includes(token)) return true;
          // Flexible matching for numbers & roman numerals (level 1 <-> level i)
          if (token === '1' && (allText.includes('level i') || allText.includes('level 1'))) return true;
          if (token === 'i' && (allText.includes('level 1') || allText.includes('level i'))) return true;
          if (token === '2' && (allText.includes('level ii') || allText.includes('level 2'))) return true;
          if (token === 'ii' && (allText.includes('level 2') || allText.includes('level ii'))) return true;
          if (token === '3' && (allText.includes('level iii') || allText.includes('level 3'))) return true;
          if (token === 'iii' && (allText.includes('level 3') || allText.includes('level iii'))) return true;
          return false;
        });
      }

      return false;
    });

    if (!cleanQuery) return matches;

    const tokens = cleanQuery.split(/[^a-z0-9]+/i).filter(Boolean);

    // Rank results: exact phrase in title > token match in title > keyword match
    return matches.sort((a, b) => {
      const aTitle = a.title.toLowerCase();
      const bTitle = b.title.toLowerCase();

      // Exact title match gets highest priority
      const aExact = aTitle === cleanQuery;
      const bExact = bTitle === cleanQuery;
      if (aExact && !bExact) return -1;
      if (!aExact && bExact) return 1;

      // Starts with query in title
      const aStarts = aTitle.startsWith(cleanQuery);
      const bStarts = bTitle.startsWith(cleanQuery);
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;

      // Includes query in title
      const aTitleIncludes = aTitle.includes(cleanQuery);
      const bTitleIncludes = bTitle.includes(cleanQuery);
      if (aTitleIncludes && !bTitleIncludes) return -1;
      if (!aTitleIncludes && bTitleIncludes) return 1;

      // Deprioritize generic PAGE badges when looking for specific resources
      if (a.badge === 'PAGE' && b.badge !== 'PAGE') return 1;
      if (a.badge !== 'PAGE' && b.badge === 'PAGE') return -1;

      // Token match count in title
      const aTokenHits = tokens.filter((t) => aTitle.includes(t)).length;
      const bTokenHits = tokens.filter((t) => bTitle.includes(t)).length;
      if (aTokenHits !== bTokenHits) return bTokenHits - aTokenHits;

      return 0;
    });
  }, [query, selectedFilter]);

  // Reset selected index when query or filter changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query, selectedFilter]);

  // Keep active item in view
  useEffect(() => {
    if (listRef.current) {
      const activeEl = listRef.current.children[selectedIndex] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  // Navigate to the target page & tab, and highlight the matching document/item
  const handleSelect = (item: SearchItem) => {
    onClose();
    startSearchHighlight(item);
    navigate(item.path);
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1 < filteredItems.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : Math.max(0, filteredItems.length - 1)));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        handleSelect(filteredItems[selectedIndex]);
      }
    }
  };

  // Category Icon helper
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'VIDEOS':
        return <Video className="w-4 h-4 text-[#E8651A]" />;
      case 'BOOKS':
        return <BookOpen className="w-4 h-4 text-[#3B82F6]" />;
      case 'REFEREES':
        return <Shield className="w-4 h-4 text-[#10B981]" />;
      case 'WEBINARS':
        return <Tv className="w-4 h-4 text-[#8B5CF6]" />;
      case 'COACHES':
        return <Users className="w-4 h-4 text-[#EC4899]" />;
      case 'VAULT':
        return <Archive className="w-4 h-4 text-[#F59E0B]" />;
      default:
        return <Sparkles className="w-4 h-4 text-[#E8651A]" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'VIDEOS':
        return 'text-[#E8651A] bg-[#E8651A]/10 border-[#E8651A]/30';
      case 'BOOKS':
        return 'text-[#3B82F6] bg-[#3B82F6]/10 border-[#3B82F6]/30';
      case 'REFEREES':
        return 'text-[#10B981] bg-[#10B981]/10 border-[#10B981]/30';
      case 'WEBINARS':
        return 'text-[#8B5CF6] bg-[#8B5CF6]/10 border-[#8B5CF6]/30';
      case 'COACHES':
        return 'text-[#EC4899] bg-[#EC4899]/10 border-[#EC4899]/30';
      case 'VAULT':
        return 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/30';
      default:
        return 'text-[#AAAAAA] bg-[#AAAAAA]/10 border-[#AAAAAA]/30';
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[999999] flex items-start justify-center pt-8 md:pt-20 px-3 md:px-4 bg-black/80 backdrop-blur-md transition-opacity duration-200"
      style={{ animation: 'fadeInModal 0.18s ease-out' }}
    >
      <style>{`
        @keyframes fadeInModal {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>

      {/* Modal Box */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-[#141414] rounded-lg border border-[#E8651A] shadow-[0_0_60px_rgba(232,101,26,0.35)] flex flex-col overflow-hidden max-h-[85vh] animate-in"
      >
        {/* Search Input Bar */}
        <div className="p-4 md:p-5 border-b border-[#2A2A2A] bg-[#181818] flex items-center gap-3">
          <Search className="w-5 h-5 md:w-6 md:h-6 text-[#E8651A] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search anything: Goaltending, Shot Clock, 3 Seconds, 5 Seconds, 8 Seconds, Manuals..."
            className="w-full bg-transparent text-white text-base md:text-lg focus:outline-none placeholder:text-[#666666] font-sans"
          />
          {query && (
            <button
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="p-1 hover:bg-[#2A2A2A] rounded text-[#888888] hover:text-white transition-colors cursor-pointer"
              title="Clear search"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={onClose}
            className="hidden md:flex items-center justify-center px-2 py-1 bg-[#222222] border border-[#333333] hover:border-[#E8651A] rounded text-xs text-[#AAAAAA] hover:text-[#E8651A] transition-colors cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Filter Pills */}
        <div className="px-4 py-2.5 bg-[#121212] border-b border-[#242424] flex items-center gap-1.5 overflow-x-auto [&::-webkit-scrollbar]:hidden">
          {FILTER_CATEGORIES.map((cat) => {
            const active = selectedFilter === cat.value;
            return (
              <button
                key={cat.value}
                onClick={() => setSelectedFilter(cat.value)}
                style={{
                  fontFamily: "'Barlow Condensed', sans-serif",
                  letterSpacing: '1px',
                }}
                className={`px-3 py-1 rounded text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#E8651A] text-white shadow-sm'
                    : 'bg-[#1C1C1C] text-[#888888] hover:text-white hover:bg-[#2A2A2A]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Results Area */}
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto p-2 md:p-3 divide-y divide-[#1F1F1F] scroll-smooth"
        >
          {filteredItems.length > 0 ? (
            filteredItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`p-3 md:p-3.5 rounded transition-colors cursor-pointer flex items-center justify-between gap-3 group ${
                    isSelected ? 'bg-[#E8651A]/15 border-l-4 border-l-[#E8651A]' : 'hover:bg-[#1A1A1A]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 rounded bg-[#1C1C1C] border border-[#2A2A2A] shrink-0 mt-0.5">
                      {getCategoryIcon(item.category)}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700 }}
                          className={`text-base md:text-lg transition-colors truncate ${
                            isSelected ? 'text-[#E8651A]' : 'text-white group-hover:text-[#E8651A]'
                          }`}
                        >
                          {renderWithOrdinals(item.title)}
                        </span>
                        <span
                          className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border shrink-0 ${getCategoryColor(
                            item.category
                          )}`}
                        >
                          {item.badge || item.category}
                        </span>
                      </div>
                      {item.description && (
                        <p className="text-xs text-[#888888] line-clamp-1 mt-0.5 font-sans">
                          {renderWithOrdinals(item.description)}
                        </p>
                      )}
                      {item.section && (
                        <span className="text-[11px] text-[#555555] mt-0.5 font-sans">
                          in <span className="text-[#888888]">{item.section}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <span
                      style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                      className={`text-xs font-bold uppercase transition-opacity flex items-center gap-1 ${
                        isSelected ? 'opacity-100 text-[#E8651A]' : 'opacity-0 group-hover:opacity-100 text-[#888888]'
                      }`}
                    >
                      <span className="hidden sm:inline">Go</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-12 px-4 text-center flex flex-col items-center">
              <Search className="w-12 h-12 text-[#333333] mb-3 stroke-1" />
              <p className="text-white font-bold text-base mb-1">No results found for "{query}"</p>
              <p className="text-xs text-[#666666] max-w-sm mb-6">
                Try searching for specific rules, violations (3, 5, 8, 24 seconds, goaltending), signals, or manuals.
              </p>

              {/* Suggestions */}
              <div className="w-full max-w-lg">
                <span className="text-[11px] uppercase tracking-wider text-[#888888] font-bold block mb-2">
                  Popular Searches
                </span>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {SUGGESTIONS.map((sug) => (
                    <button
                      key={sug}
                      onClick={() => setQuery(sug)}
                      className="px-2.5 py-1 rounded bg-[#1C1C1C] hover:bg-[#E8651A] hover:text-white text-xs text-[#AAAAAA] transition-colors cursor-pointer border border-[#2A2A2A]"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Suggestions footer when query is empty */}
        {!query && (
          <div className="p-3 bg-[#111111] border-t border-[#222222]">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
              <span className="text-[11px] uppercase tracking-wider text-[#666666] font-bold shrink-0 mr-1">
                Suggestions:
              </span>
              {SUGGESTIONS.slice(0, 7).map((sug) => (
                <button
                  key={sug}
                  onClick={() => setQuery(sug)}
                  className="px-2 py-0.5 rounded bg-[#1C1C1C] hover:bg-[#2A2A2A] hover:text-[#E8651A] text-[11px] text-[#888888] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {sug}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Keyboard Hints Bar */}
        <div className="px-4 py-2.5 bg-[#0C0C0C] border-t border-[#1C1C1C] flex items-center justify-between text-[11px] text-[#666666]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-[#1C1C1C] text-[#AAAAAA] border border-[#2A2A2A] text-[10px]">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-[#1C1C1C] text-[#AAAAAA] border border-[#2A2A2A] text-[10px]">↓</kbd>
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-[#1C1C1C] text-[#AAAAAA] border border-[#2A2A2A] text-[10px]">
                <CornerDownLeft className="w-2.5 h-2.5 inline" />
              </kbd>
              Select
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-[#1C1C1C] text-[#AAAAAA] border border-[#2A2A2A] text-[10px]">ESC</kbd>
              Close
            </span>
          </div>
          <span className="hidden sm:inline text-[#444444]">
            {filteredItems.length} result{filteredItems.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
