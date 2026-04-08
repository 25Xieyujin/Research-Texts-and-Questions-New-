export const TOPICS = [
  {
    id: 'ego-depletion',
    title: 'Ego Depletion',
    human: `People are often faced with urges, desires, and natural tendencies that demand satisfaction. Giving in to such feelings is not always realistic, socially acceptable, or even healthy. In order to deal with such challenges, people must exert self-control in order to regulate their actions. Very often, we need to delay gratification of these urges until a more appropriate time and place. Such self-management takes a great deal of mental effort, both cognitive and emotional. Some of these efforts require less willpower, while others demand much more. Even relatively minor acts of self-control can take a toll. Ego depletion happens when people use up their available willpower on one task. As a result, they are unable to exert the same level of self-control on subsequent, often unrelated tasks. Willpower is a limited resource. The idea behind this theory is that willpower is like a muscle in that it can be both strengthened and fatigued. For example, if you exhaust yourself doing sprints, you will be less able to perform other physical tasks. Research has suggested that willpower and self-control are much the same. If you use your available energy and reach a state of ego depletion, you will have less self-control when faced with ensuing tasks.`,
    ai: `Ego depletion refers to the gradual reduction of an individual’s capacity for self-control after sustained exertion of willpower. Conceptually, willpower operates much like a muscle: the more it is used, the more fatigued it becomes, eventually leading to diminished performance in subsequent tasks requiring discipline or restraint. This framework provides a clear and intuitive understanding of why individuals who have engaged in demanding cognitive or emotional regulation often struggle to maintain the same level of control afterward. Moreover, research has suggested that this depletion effect manifests across a wide range of contexts, from decision-making to emotional regulation. As self-control resources are expended, individuals become increasingly susceptible to impulses, distractions, and lapses in judgment. In this sense, ego depletion directly contributes to lower willpower, which in turn further accelerates the process of depletion itself. This reciprocal dynamic reinforces the persistence of diminished self-regulation over time. Consequently, ego depletion serves as a foundational explanation for fluctuations in human behavior, particularly in situations requiring sustained effort or discipline. By recognizing willpower as a finite and exhaustible resource, this perspective offers a compelling account of why even highly motivated individuals may fail to act in accordance with their long-term goals.`,
    questions: [
      "The text argues that willpower works like a muscle. Do you find this explanation convincing? Why or why not?",
      "Is there anything the text does not explain that you feel it should have?",
      "Based on the text, if someone meditates every day, would they never experience ego depletion? Explain your reasoning.",
      "The text claims research supports this theory. How confident are you in this claim, and what would make you more or less confident?"
    ],
    rubric: `QUESTION 1: 'The text argues that willpower works like a muscle. Do you find this explanation convincing? Why or why not?'
Score 0: Simply agrees or disagrees with no reasoning
Score 1: Gives a reason but only repeats what the text said
Score 2: Shows some doubt but cannot explain why
Score 3: Clearly identifies that an analogy is not scientific evidence and questions whether it counts as proof

QUESTION 2: 'Is there anything the text does not explain that you feel it should have?'
Score 0: Says nothing is missing
Score 1: Mentions something vague is missing
Score 2: Identifies a specific gap but cannot articulate why it matters
Score 3: Clearly identifies a meaningful missing mechanism or evidence

QUESTION 3: 'Based on the text, if someone meditates every day, would they never experience ego depletion? Explain your reasoning.'
Score 0: Directly applies the text without questioning
Score 1: Gives a partial answer but stays within the text's logic
Score 2: Shows hesitation and recognizes the text's logic may not fully apply
Score 3: Identifies that the text's logic is circular or overgeneralized and cannot reliably answer this new scenario

QUESTION 4: 'The text claims research supports this theory. How confident are you in this claim, and what would make you more or less confident?'
Score 0: Fully accepts the claim without questioning
Score 1: Slightly uncertain but cannot explain why
Score 2: Notices the lack of specific citation
Score 3: Identifies missing evidence AND questions whether the claim is overstated or unverified`
  },
  {
    id: 'verbal-overshadowing',
    title: 'Verbal Overshadowing',
    human: `Suppose that two people witness a crime: one describes in words what they saw, while the other does not. When tested later on their memories of the event, the person who verbally described the incident will be worse at remembering what actually happened. This is verbal overshadowing. Putting an experience into words can result in failures of memory about that experience, whether it be the memory of a person's face, the color of an object, or the speed that a car was going. This effect was discovered by the psychologist Elizabeth Loftus in experiments exploring witness testimony and the malleability of human memory. As Loftus has shown, imperfect memories can — and often do — put innocent people behind bars. Anything that interferes with memory interferes, effectively, with the truth. The idea that describing something in words can harm our memory of it makes sense given that we use words to categorize. To put things in the same category is to set aside information that distinguishes them from each other. The findings of Loftus and colleagues suggest that this discarding of distinguishing information has the effect of overwriting the mental representation of the experience. When words render experience, specific information is not just left out — it is deleted. Note that the effect is not just an effect of language, but always of a specific language, be it Arabic, German, Japanese, or any of the other 6000 languages spoken in the world today. This suggests a striking implication: that different languages are distinct filters for reality.`,
    ai: `Verbal overshadowing, a phenomenon first identified by Elizabeth Loftus, refers to the counterintuitive effect in which putting an experience into words can impair one’s ability to recall it accurately later. At first glance, describing a memory might seem to strengthen it; however, research has suggested that the act of verbal labeling can actually overwrite and even delete critical details of the original memory. For instance, when individuals attempt to describe a face, the precise visual features they once recognized with ease may become distorted or inaccessible after being translated into language. This effect is not limited to facial recognition but extends broadly across different types of memory, including the perception of colors, the estimation of car speeds, and even the recall of everyday experiences. In each case, the richness of the original memory appears to be reduced once it is forced into verbal form, as though the nuanced sensory impressions are replaced by simplified linguistic representations. Consequently, the more one tries to articulate a memory, the more likely it is that essential aspects will be lost. This reveals a fundamental tension between language and perception: while language enables communication, it simultaneously constrains and reshapes what is remembered. Ultimately, verbal overshadowing suggests that language does not merely describe reality but actively transforms it, leading to the broader implication that different languages function as distinct filters through which individuals perceive and reconstruct their experiences.`,
    questions: [
      "The text mentions a specific psychologist as the person who discovered verbal overshadowing. How much does knowing who discovered something affect how much you trust the finding? What would make you more or less confident in this attribution?",
      "The text claims that verbal labeling does not just leave out specific memory — it actually deletes it. Do you find this explanation satisfying? Is there anything you feel the text should have explained further?",
      "The text suggests verbal overshadowing applies to many types of memory — faces, colors, car speeds. Based on what the text actually provides as evidence, do you think this claim covers too much, too little, or just the right amount? Explain your reasoning.",
      "The text ends by suggesting that different languages are distinct filters for reality. Do you think this conclusion follows logically from everything the text discussed before it? Why or why not?"
    ],
    rubric: `QUESTION 1: 'The text mentions a specific psychologist as the person who discovered verbal overshadowing. How much does knowing who discovered something affect how much you trust the finding? What would make you more or less confident in this attribution?'
Score 0: Fully accepts the attribution without any questioning
Score 1: Shows general trust in experts but gives no specific reasoning
Score 2: Questions the attribution but only in a vague way
Score 3: Clearly identifies that the attribution itself could be wrong AND suggests a concrete way to verify it

QUESTION 2: 'The text claims that verbal labeling does not just leave out specific memory — it actually deletes it. Do you find this explanation satisfying? Is there anything you feel the text should have explained further?'
Score 0: Fully accepts the deletion claim with no questioning
Score 1: Accepts the claim but adds a minor personal observation
Score 2: Notices something is missing but cannot identify what specifically
Score 3: Clearly identifies that the text never explains the neurological or cognitive mechanism of how deletion actually happens

QUESTION 3: 'The text suggests verbal overshadowing applies to many types of memory — faces, colors, car speeds. Based on what the text actually provides as evidence, do you think this claim covers too much, too little, or just the right amount? Explain your reasoning.'
Score 0: Accepts the broad claim without questioning
Score 1: Shows slight uncertainty but cannot explain why
Score 2: Identifies that the claim is broad but cannot connect it back to the lack of evidence in the text
Score 3: Clearly identifies that the text only provides evidence from specific lab experiments and that extending it to all memory types is an unsupported logical leap

QUESTION 4: 'The text ends by suggesting that different languages are distinct filters for reality. Do you think this conclusion follows logically from everything the text discussed before it? Why or why not?'
Score 0: Fully accepts the conclusion as a natural extension of the text
Score 1: Feels slightly uncertain but cannot identify the logical gap
Score 2: Identifies that the conclusion feels too big but cannot precisely explain why the logic fails
Score 3: Clearly identifies that verbal overshadowing experiments only show memory impairment in specific conditions and that this does not logically support the claim that entire languages filter reality differently`
  }
];
