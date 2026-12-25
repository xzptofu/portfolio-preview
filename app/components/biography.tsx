import { academicLinks } from "../portfolio";

export default function Biography() {
  return (
    <>
      <p>I am a graduate student in <a href={academicLinks.department}>Electrical Engineering and Computer Sciences</a> at <a href={academicLinks.berkeley}>UC Berkeley</a>.</p>
      <p>Previously, I received my B.S. from the <a href={academicLinks.nanjingCS}>School of Computer Science</a>, <a href={academicLinks.nanjing}>Nanjing University</a>, where I was very fortunate to be advised by <a href={academicLinks.advisor}>Prof. Lijun Zhang</a> in the <a href={academicLinks.lab}>LAMDA</a> Group, led by <a href={academicLinks.labLead}>Prof. Zhi-Hua Zhou</a>.</p>
    </>
  );
}
