import { BookOpen } from "lucide-react";

const references = [
  {
    title: "Menstrual symptoms and session choices",
    prompt:
      "If the client raises the subject, ask how they feel today and what they would like to adjust. Record the agreed session change if useful.",
    context:
      "Average performance differences between cycle phases were small and the evidence varied across studies. Individual experience is a better starting point for this conversation.",
    source: "McNulty et al. · systematic review",
    url: "https://pubmed.ncbi.nlm.nih.gov/32661839/",
  },
  {
    title: "Pregnancy and return after birth",
    prompt:
      "Review current activity, preferences and any guidance the client has received from their maternity team before agreeing a block.",
    context:
      "WHO activity guidance distinguishes pregnancy and postpartum and accounts for medical contraindications. The coach can revisit the plan when circumstances change.",
    source: "WHO · recommendations on maternal health",
    url: "https://iris.who.int/bitstream/handle/10665/380666/9789240080591-eng.pdf#page=140",
  },
  {
    title: "Strength through the menopause transition",
    prompt:
      "Ask which daily activities the client wants to maintain. Choose a meaningful strength goal and return to it at the next review.",
    context:
      "NICE highlights maintaining muscle mass and strength through physical activity when discussing menopause.",
    source: "NICE NG23 · recommendations",
    url: "https://www.nice.org.uk/guidance/ng23/chapter/recommendations",
  },
  {
    title: "Comparing finger-training sessions",
    prompt:
      "For an experienced adult climber, note the edge, grip, assistance or added load, work time and rest time. Check which of these changed before interpreting the next attempt.",
    context:
      "Source identified in the Happy Fingers reference audit. This study compared two hang protocols in experienced climbers. Its findings have limited applicability to beginners.",
    source: "López-Rivera & González-Badillo · original study",
    url: "https://doi.org/10.1080/19346182.2012.716061",
  },
];
export default function CoachingReferences() {
  return (
    <details className="cw-reference">
      <summary>
        <BookOpen size={16} /> Coaching references
      </summary>
      {references.map((r) => (
        <details key={r.title}>
          <summary>{r.title}</summary>
          <p>{r.prompt}</p>
          <p>{r.context}</p>
          <a href={r.url} target="_blank" rel="noreferrer">
            {r.source} ↗
          </a>
        </details>
      ))}
    </details>
  );
}
