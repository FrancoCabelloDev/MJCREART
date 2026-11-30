import s from "../home.module.css";

export default function Art({ kind }: { kind: string }) {
  return <span aria-hidden="true" className={s.art} data-kind={kind}><i/><i/><i/><i/></span>;
}
