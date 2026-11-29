import styles from './PageSection.module.css';

interface PageSectionProps {
  title: string;
  /** A short note set to the right of the heading. */
  aside?: React.ReactNode;
  /** Heading level: 2 for page sections, 3 for sections under a page title. */
  level?: 2 | 3;
  className?: string;
  children: React.ReactNode;
}

/** A section of a journal page with a red-ink (rubric) heading. */
export function PageSection({ title, aside, level = 2, className, children }: PageSectionProps) {
  const id = `section-${title.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <section className={`${styles.section} ${className ?? ''}`} aria-labelledby={id}>
      <div className={styles.head}>
        <Heading id={id} className={styles.title}>
          {title}
        </Heading>
        {aside ? <p className={styles.aside}>{aside}</p> : null}
      </div>
      {children}
    </section>
  );
}
