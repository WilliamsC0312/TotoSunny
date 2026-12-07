(function () {
  "use strict";
  const HAGEMI = { rigData: {
"annoyed": {
"size": [
500,
640
],
"eyes": [
[
176.0,
255.0
],
[
269.0,
237.0
]
],
"ahoge": [
218,
1
],
"earL": [
146,
66
],
"earR": [
292,
60
],
"tail": [
[
302,
483
],
[
397,
500
],
[
488,
488
]
],
"blink": [
114,
189
],
"tailRect": [
344,
426,
156,
122
]
},
"asking": {
"size": [
547,
640
],
"eyes": [
[
188.0,
213.5
],
[
273.5,
225.5
]
],
"ahoge": [
265,
2
],
"earL": [
160,
2
],
"earR": [
294,
16
],
"tail": [
[
345,
464
],
[
491,
400
],
[
436,
273
]
],
"blink": [
131,
169
],
"tailRect": [
418,
242,
129,
193
]
},
"busy_left": {
"size": [
505,
640
],
"eyes": [
[
137.0,
235.0
],
[
205.5,
237.5
]
],
"ahoge": [
181,
1
],
"earL": [
117,
23
],
"earR": [
301,
27
],
"tail": [
[
336,
500
],
[
448,
509
],
[
465,
405
]
],
"blink": [
91,
199
],
"tailRect": [
331,
378,
174,
153
]
},
"busy_right": {
"size": [
498,
640
],
"eyes": [
[
297,
224
],
[
370,
216
]
],
"ahoge": [
303,
1
],
"earL": [
210,
26
],
"earR": [
388,
41
],
"tail": [
[
190,
483
],
[
69,
483
],
[
26,
414
]
],
"blink": [
248,
178
],
"tailRect": [
0,
375,
179,
156
]
},
"bye": {
"size": [
460,
640
],
"eyes": [
[
152.5,
205.0
],
[
227.5,
212.0
]
],
"ahoge": [
226,
1
],
"earL": [
129,
10
],
"earR": [
246,
6
],
"tail": [
[
293,
466
],
[
414,
448
],
[
397,
328
]
],
"blink": [
103,
166
],
"tailRect": [
295,
308,
138,
185
]
},
"coaxed": {
"size": [
473,
640
],
"eyes": [
[
172,
241
],
[
259,
203
]
],
"ahoge": [
226,
1
],
"earL": [
67,
49
],
"earR": [
314,
13
],
"tail": [
[
310,
483
],
[
414,
466
],
[
405,
345
]
],
"tailRect": [
321,
329,
125,
189
]
},
"compact": {
"size": [
572,
640
],
"eyes": [
[
219.5,
258.0
],
[
302.5,
231.0
]
],
"ahoge": [
243,
1
],
"earL": [
197,
35
],
"earR": [
363,
19
],
"tail": [
[
452,
558
],
[
538,
558
],
[
510,
471
]
],
"blink": [
164,
188
],
"tailRect": [
438,
423,
129,
177
]
},
"delegating": {
"size": [
650,
640
],
"eyes": [
[
283,
228
],
[
370,
200
]
],
"ahoge": [
286,
2
],
"earL": [
260,
15
],
"earR": [
393,
7
],
"tail": [
[
500,
500
],
[
630,
456
],
[
587,
391
]
],
"tailRect": [
468,
371,
182,
144
]
},
"dizzy": {
"size": [
501,
640
],
"eyes": [
[
179.5,
243.0
],
[
275.0,
258.5
]
],
"ahoge": [
264,
5
],
"earL": [
147,
1
],
"earR": [
298,
14
],
"tail": [
[
362,
431
],
[
414,
517
],
[
422,
603
]
],
"blink": [
116,
193
],
"tailRect": [
338,
471,
115,
139
]
},
"drawing": {
"size": [
613,
640
],
"eyes": [
[
282.0,
224.5
],
[
363.5,
225.0
]
],
"ahoge": [
360,
1
],
"earL": [
247,
16
],
"earR": [
383,
7
],
"tail": [
[
418,
541
],
[
510,
510
],
[
561,
439
]
],
"blink": [
228,
182
],
"tailRect": [
435,
424,
143,
126
]
},
"edge_left": {
"size": [
292,
640
],
"eyes": [
[
37.0,
210.5
],
[
118.5,
224.0
]
],
"ahoge": [
124,
1
],
"earL": [
9,
6
],
"earR": [
138,
4
],
"tail": [
[
86,
448
],
[
155,
517
],
[
207,
466
]
],
"blink": [
0,
168
],
"tailRect": [
117,
449,
98,
103
]
},
"edge_left_peek": {
"size": [
363,
640
],
"eyes": [
[
121,
233
],
[
193,
224
]
],
"ahoge": [
126,
0
],
"earL": [
102,
43
],
"earR": [
227,
8
],
"tail": [
[
155,
466
],
[
207,
534
],
[
276,
483
]
],
"tailRect": [
186,
449,
101,
101
]
},
"edge_right": {
"size": [
270,
640
],
"eyes": [
[
147.5,
231.0
],
[
224.5,
193.0
]
],
"ahoge": [
128,
3
],
"earL": [
124,
3
],
"earR": [
248,
2
],
"tail": [
[
190,
483
],
[
121,
534
],
[
72,
469
]
],
"blink": [
96,
153
],
"tailRect": [
64,
450,
97,
102
]
},
"edge_right_peek": {
"size": [
362,
640
],
"eyes": [
[
152,
224
],
[
228,
193
]
],
"ahoge": [
201,
0
],
"earL": [
114,
3
],
"earR": [
247,
29
],
"tail": [
[
181,
500
],
[
103,
543
],
[
69,
469
]
],
"tailRect": [
63,
453,
98,
109
]
},
"fest_christmas": {
"size": [
493,
640
],
"eyes": [
[
179.5,
263.0
],
[
265.0,
238.5
]
],
"ahoge": [
219,
3
],
"earL": [
135,
6
],
"earR": [
301,
1
],
"tail": [
[
345,
483
],
[
448,
509
],
[
465,
448
]
],
"blink": [
123,
194
]
},
"fest_dragonboat": {
"size": [
494,
640
],
"eyes": [
[
178.5,
256.5
],
[
262.5,
233.0
]
],
"ahoge": [
216,
1
],
"earL": [
89,
38
],
"earR": [
348,
19
],
"tail": [
[
336,
500
],
[
431,
517
],
[
457,
448
]
],
"blink": [
123,
189
],
"tailRect": [
334,
443,
137,
117
]
},
"fest_halloween": {
"size": [
535,
640
],
"eyes": [
[
172,
226
],
[
262,
215
]
],
"ahoge": [
199,
3
],
"earL": [
103,
45
],
"earR": [
295,
0
]
},
"fest_lantern": {
"size": [
490,
640
],
"eyes": [
[
180.5,
257.0
],
[
267.5,
236.0
]
],
"ahoge": [
219,
1
],
"earL": [
105,
30
],
"earR": [
344,
21
],
"tail": [
[
336,
500
],
[
431,
517
],
[
457,
448
]
],
"blink": [
123,
191
],
"tailRect": [
331,
433,
140,
121
]
},
"fest_midautumn": {
"size": [
495,
640
],
"eyes": [
[
157,
242
],
[
262,
224
]
],
"ahoge": [
214,
1
],
"earL": [
88,
51
],
"earR": [
339,
14
],
"tail": [
[
353,
517
],
[
440,
534
],
[
457,
431
]
],
"tailRect": [
342,
404,
127,
150
]
},
"fest_national": {
"size": [
491,
640
],
"eyes": [
[
179.5,
259.0
],
[
267.0,
235.5
]
],
"ahoge": [
215,
1
],
"earL": [
100,
32
],
"earR": [
350,
21
],
"tail": [
[
353,
517
],
[
440,
526
],
[
457,
448
]
],
"blink": [
121,
190
],
"tailRect": [
349,
438,
126,
116
]
},
"fest_newyear": {
"size": [
496,
640
],
"eyes": [
[
189.0,
254.5
],
[
275.5,
234.0
]
],
"ahoge": [
229,
1
],
"earL": [
129,
21
],
"earR": [
302,
1
],
"tail": [
[
345,
517
],
[
440,
534
],
[
462,
457
]
],
"blink": [
131,
189
],
"tailRect": [
351,
442,
125,
118
]
},
"fest_spring": {
"size": [
494,
640
],
"eyes": [
[
178.5,
263.0
],
[
265.5,
238.0
]
],
"ahoge": [
217,
1
],
"earL": [
90,
44
],
"earR": [
350,
21
],
"tail": [
[
353,
517
],
[
431,
517
],
[
457,
448
]
],
"blink": [
121,
193
]
},
"float": {
"size": [
497,
640
],
"eyes": [
[
198,
224
],
[
272,
241
]
],
"ahoge": [
199,
2
],
"earL": [
161,
24
],
"earR": [
351,
16
],
"tail": [
[
345,
466
],
[
448,
414
],
[
440,
319
]
],
"tailRect": [
336,
315,
122,
172
]
},
"forgiven": {
"size": [
530,
640
],
"eyes": [
[
187.5,
264.5
],
[
271.0,
227.5
]
],
"ahoge": [
192,
1
],
"earL": [
165,
13
],
"earR": [
299,
4
],
"tail": [
[
351,
403
],
[
500,
316
],
[
456,
219
]
],
"blink": [
132,
184
],
"tailRect": [
419,
209,
111,
192
]
},
"greet_afternoon": {
"size": [
517,
640
],
"eyes": [
[
190.0,
237.0
],
[
281.0,
242.5
]
],
"ahoge": [
286,
1
],
"earL": [
159,
6
],
"earR": [
303,
4
],
"tail": [
[
371,
500
],
[
457,
526
],
[
509,
448
]
],
"blink": [
129,
190
],
"tailRect": [
358,
426,
159,
140
]
},
"greet_dawn": {
"size": [
468,
640
],
"eyes": [
[
181,
259
],
[
272,
241
]
],
"ahoge": [
272,
0
],
"earL": [
157,
31
],
"earR": [
294,
3
],
"tail": [
[
207,
483
],
[
328,
500
],
[
293,
603
]
]
},
"greet_evening": {
"size": [
524,
640
],
"eyes": [
[
189.5,
245.0
],
[
271.5,
212.0
]
],
"ahoge": [
198,
1
],
"earL": [
168,
18
],
"earR": [
317,
5
],
"tail": [
[
351,
474
],
[
509,
404
],
[
482,
295
]
],
"blink": [
135,
169
],
"tailRect": [
382,
282,
142,
203
]
},
"greet_morning": {
"size": [
506,
640
],
"eyes": [
[
198,
216
],
[
276,
207
]
],
"ahoge": [
225,
1
],
"earL": [
155,
57
],
"earR": [
295,
44
],
"tail": [
[
345,
483
],
[
431,
543
],
[
483,
448
]
],
"tailRect": [
358,
399,
140,
162
]
},
"greet_night": {
"size": [
546,
640
],
"eyes": [
[
224.0,
245.5
],
[
305.5,
216.5
]
],
"ahoge": [
247,
1
],
"earL": [
133,
27
],
"earR": [
348,
1
],
"tail": [
[
364,
491
],
[
527,
400
],
[
491,
273
]
],
"blink": [
170,
174
],
"tailRect": [
380,
297,
166,
212
]
},
"greet_noon": {
"size": [
484,
640
],
"eyes": [
[
190.0,
248.0
],
[
276.5,
228.0
]
],
"ahoge": [
234,
1
],
"earL": [
131,
12
],
"earR": [
335,
12
],
"tail": [
[
328,
500
],
[
448,
448
],
[
397,
371
]
],
"blink": [
132,
183
],
"tailRect": [
333,
356,
121,
166
]
},
"happy": {
"size": [
502,
640
],
"eyes": [
[
203,
241
],
[
293,
233
]
],
"ahoge": [
242,
1
],
"earL": [
115,
24
],
"earR": [
358,
15
],
"tail": [
[
353,
517
],
[
440,
500
],
[
457,
405
]
],
"tailRect": [
359,
394,
127,
157
]
},
"hum": {
"size": [
510,
640
],
"eyes": [
[
181,
241
],
[
279,
233
]
],
"ahoge": [
212,
1
],
"earL": [
68,
58
],
"earR": [
353,
20
],
"tail": [
[
336,
534
],
[
431,
552
],
[
474,
474
]
],
"tailRect": [
353,
470,
123,
107
]
},
"idle-2": {
"size": [
494,
640
],
"eyes": [
[
178.5,
263.0
],
[
265.5,
238.5
]
],
"ahoge": [
219,
1
],
"earL": [
91,
44
],
"earR": [
350,
21
],
"tail": [
[
328,
534
],
[
431,
569
],
[
462,
491
]
],
"blink": [
121,
193
],
"tailRect": [
346,
439,
128,
117
]
},
"idle-3": {
"size": [
503,
640
],
"eyes": [
[
190.5,
271.5
],
[
287.5,
237.0
]
],
"ahoge": [
191,
1
],
"earL": [
165,
12
],
"earR": [
343,
7
],
"tail": [
[
353,
552
],
[
431,
578
],
[
474,
500
]
],
"blink": [
126,
187
],
"tailRect": [
366,
466,
117,
101
]
},
"idle": {
"size": [
555,
640
],
"eyes": [
[
195.5,
298.0
],
[
308.0,
278.5
]
],
"ahoge": [
230,
2
],
"earL": [
78,
40
],
"earR": [
410,
26
],
"tail": [
[
370,
574
],
[
463,
602
],
[
500,
528
]
],
"blink": [
121,
220
],
"tailRect": [
379,
498,
126,
102
]
},
"listening": {
"size": [
511,
640
],
"eyes": [
[
186.0,
258.0
],
[
287.0,
265.5
]
],
"ahoge": [
252,
1
],
"earL": [
138,
6
],
"earR": [
372,
16
],
"tail": [
[
336,
552
],
[
431,
578
],
[
466,
491
]
],
"blink": [
119,
206
],
"tailRect": [
367,
464,
117,
105
]
},
"oops": {
"size": [
522,
640
],
"eyes": [
[
187.5,
261.5
],
[
289.5,
244.5
]
],
"ahoge": [
214,
1
],
"earL": [
155,
55
],
"earR": [
315,
53
],
"tail": [
[
360,
509
],
[
456,
544
],
[
505,
465
]
],
"blink": [
120,
191
],
"tailRect": [
358,
442,
149,
138
]
},
"pat": {
"size": [
508,
640
],
"eyes": [
[
181,
267
],
[
290,
250
]
],
"ahoge": [
190,
1
],
"earL": [
152,
21
],
"earR": [
351,
7
],
"tail": [
[
362,
517
],
[
448,
534
],
[
500,
457
]
],
"tailRect": [
362,
445,
146,
127
]
},
"proud": {
"size": [
477,
640
],
"eyes": [
[
164,
250
],
[
267,
241
]
],
"ahoge": [
203,
1
],
"earL": [
92,
60
],
"earR": [
321,
22
],
"tail": [
[
328,
483
],
[
431,
500
],
[
448,
405
]
],
"tailRect": [
329,
392,
136,
145
]
},
"puffed": {
"size": [
501,
640
],
"eyes": [
[
173.5,
250.5
],
[
261.0,
233.0
]
],
"ahoge": [
223,
1
],
"earL": [
102,
36
],
"earR": [
350,
18
],
"tail": [
[
336,
517
],
[
431,
534
],
[
474,
457
]
],
"blink": [
115,
187
],
"tailRect": [
357,
430,
130,
129
]
},
"reading": {
"size": [
518,
640
],
"eyes": [
[
199.5,
274.5
],
[
294.0,
267.0
]
],
"ahoge": [
249,
1
],
"earL": [
102,
28
],
"earR": [
396,
27
],
"tail": [
[
353,
534
],
[
422,
560
],
[
466,
491
]
],
"blink": [
137,
218
],
"tailRect": [
368,
474,
110,
103
]
},
"redhot": {
"size": [
584,
640
],
"eyes": [
[
228.0,
259.5
],
[
314.0,
239.0
]
],
"ahoge": [
269,
1
],
"earL": [
156,
31
],
"earR": [
373,
40
],
"tail": [
[
372,
510
],
[
549,
510
],
[
529,
363
]
],
"blink": [
171,
194
],
"tailRect": [
385,
333,
199,
222
]
},
"running": {
"size": [
538,
640
],
"eyes": [
[
199.0,
257.5
],
[
298.5,
247.5
]
],
"ahoge": [
241,
1
],
"earL": [
120,
23
],
"earR": [
370,
17
],
"tail": [
[
348,
536
],
[
438,
545
],
[
491,
455
]
],
"blink": [
133,
196
],
"tailRect": [
390,
442,
112,
104
]
},
"searching": {
"size": [
496,
640
],
"eyes": [
[
187.0,
274.0
],
[
284.0,
252.0
]
],
"ahoge": [
220,
1
],
"earL": [
73,
53
],
"earR": [
366,
28
],
"tail": [
[
362,
569
],
[
431,
586
],
[
462,
474
]
],
"blink": [
122,
202
],
"tailRect": [
351,
460,
120,
118
]
},
"sleeping": {
"size": [
525,
640
],
"eyes": [
[
237,
237
],
[
298,
246
]
],
"ahoge": [
233,
42
],
"earL": [
170,
1
],
"earR": [
313,
50
],
"tail": [
[
333,
544
],
[
421,
561
],
[
456,
491
]
]
},
"stretch": {
"size": [
467,
640
],
"eyes": [
[
181,
241
],
[
284,
233
]
],
"ahoge": [
211,
1
],
"earL": [
98,
28
],
"earR": [
330,
16
],
"tail": [
[
353,
569
],
[
414,
586
],
[
445,
500
]
],
"tailRect": [
373,
437,
77,
111
]
},
"sulk": {
"size": [
548,
640
],
"eyes": [
[
272.5,
266.0
],
[
359.5,
233.5
]
],
"ahoge": [
250,
1
],
"earL": [
244,
1
],
"earR": [
381,
67
],
"tail": [
[
305,
590
],
[
164,
518
],
[
109,
470
]
],
"blink": [
215,
188
]
},
"surprised": {
"size": [
534,
640
],
"eyes": [
[
209.5,
260.5
],
[
308.0,
245.0
]
],
"ahoge": [
253,
1
],
"earL": [
130,
14
],
"earR": [
364,
3
],
"tail": [
[
375,
518
],
[
464,
545
],
[
518,
455
]
],
"blink": [
144,
194
],
"tailRect": [
363,
424,
150,
148
]
},
"swamped_left": {
"size": [
516,
640
],
"eyes": [
[
147.5,
243.5
],
[
223.0,
212.0
]
],
"ahoge": [
168,
1
],
"earL": [
127,
29
],
"earR": [
294,
28
],
"tail": [
[
371,
466
],
[
500,
397
],
[
414,
319
]
],
"blink": [
97,
173
]
},
"swamped_right": {
"size": [
496,
640
],
"eyes": [
[
278.5,
219.0
],
[
357.0,
218.5
]
],
"ahoge": [
310,
1
],
"earL": [
218,
26
],
"earR": [
376,
58
],
"tail": [
[
138,
483
],
[
17,
397
],
[
78,
328
]
],
"blink": [
226,
178
],
"tailRect": [
0,
269,
198,
188
]
},
"thinking": {
"size": [
504,
640
],
"eyes": [
[
186.0,
255.5
],
[
288.5,
232.0
]
],
"ahoge": [
209,
1
],
"earL": [
53,
63
],
"earR": [
342,
17
],
"tail": [
[
350,
512
],
[
478,
415
],
[
410,
372
]
],
"blink": [
118,
179
],
"tailRect": [
349,
328,
155,
221
]
},
"tired": {
"size": [
499,
640
],
"eyes": [
[
179.0,
286.0
],
[
284.5,
264.0
]
],
"ahoge": [
193,
1
],
"earL": [
47,
66
],
"earR": [
360,
17
],
"tail": [
[
345,
552
],
[
422,
569
],
[
453,
474
]
],
"blink": [
109,
209
],
"tailRect": [
352,
463,
110,
105
]
},
"update": {
"size": [
482,
640
],
"eyes": [
[
194.0,
255.5
],
[
274.0,
233.0
]
],
"ahoge": [
232,
1
],
"earL": [
140,
26
],
"earR": [
318,
22
],
"tail": [
[
328,
500
],
[
422,
491
],
[
440,
405
]
],
"blink": [
141,
191
],
"tailRect": [
344,
389,
117,
140
]
},
"writing": {
"size": [
494,
640
],
"eyes": [
[
184.5,
274.0
],
[
283.5,
259.5
]
],
"ahoge": [
227,
1
],
"earL": [
78,
39
],
"earR": [
380,
34
],
"tail": [
[
336,
543
],
[
422,
569
],
[
466,
491
]
],
"blink": [
119,
208
],
"tailRect": [
354,
476,
123,
103
]
},
"yawn": {
"size": [
514,
640
],
"eyes": [
[
173,
270
],
[
290,
250
]
],
"ahoge": [
226,
1
],
"earL": [
77,
53
],
"earR": [
380,
42
],
"tail": [
[
353,
560
],
[
431,
569
],
[
474,
486
]
],
"tailRect": [
357,
477,
123,
107
]
}
} };
// --- util.js ---
HAGEMI.MARGIN = 220;
HAGEMI.util = {
  clamp: (value, low, high) => Math.min(high, Math.max(low, value)),
  lerp: (a, b, t) => a + (b - a) * t,
  rand: (low, high) => low + Math.random() * (high - low),
  smooth(a, b, value) {
    const t = Math.min(1, Math.max(0, (value - a) / (b - a)));
    return t * t * (3 - 2 * t);
  },
  gauss: (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)),
};


// --- styles.js ---
HAGEMI.css = `
:host { all: initial; }
.stage { position: fixed; left: 0; top: 0; pointer-events: none; will-change: transform; }
.layer { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.hit { position: absolute; pointer-events: auto; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.hit:active { cursor: grabbing; }

.bubble {
  position: fixed; left: 0; top: 0; max-width: 248px; min-width: 40px; padding: 9px 13px 10px;
  background: #fffdfb; color: #2a1b3d; border: 2px solid #a78bfa; border-radius: 15px;
  font: 500 13px/1.5 "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif;
  box-shadow: 0 6px 22px rgba(46, 24, 104, 0.28); pointer-events: auto; cursor: pointer;
  opacity: 0; visibility: hidden; transition: opacity 0.16s ease, visibility 0.16s; word-break: break-word; white-space: pre-wrap;
}
.bubble.show { opacity: 1; visibility: visible; }
.bubble::after {
  content: ''; position: absolute; width: 11px; height: 11px; background: inherit;
  border-right: 2px solid #a78bfa; border-bottom: 2px solid #a78bfa; left: var(--tail-x, 50%); bottom: -7.5px;
  transform: translateX(-50%) rotate(45deg); border-bottom-right-radius: 3px;
}
.bubble[data-side="right"]::after { left: -7.5px; top: 18px; bottom: auto; transform: rotate(135deg); }
.bubble[data-side="left"]::after { left: auto; right: -7.5px; top: 18px; bottom: auto; transform: rotate(-45deg); }
.mark { color: #8b5cf6; font-weight: 700; margin-right: 4px; }
.mark:empty { display: none; }

.hud {
  position: fixed; left: 0; top: 0; min-width: 196px; padding: 8px 11px; display: grid; gap: 5px;
  background: rgba(32, 24, 58, 0.93); color: #efe9ff; border: 1px solid rgba(167, 139, 250, 0.55); border-radius: 11px;
  font: 500 11.5px/1.35 "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif;
  box-shadow: 0 6px 22px rgba(10, 4, 30, 0.42); pointer-events: none; opacity: 0; visibility: hidden; transition: opacity 0.14s ease;
}
.hud.show { opacity: 1; visibility: visible; }
.row { display: flex; align-items: center; gap: 7px; white-space: nowrap; }
.label { color: #c3b6ee; flex: 0 0 auto; }
.value { margin-left: auto; font-variant-numeric: tabular-nums; }
.meter { flex: 1 1 42px; min-width: 42px; height: 5px; border-radius: 3px; background: rgba(255, 255, 255, 0.16); overflow: hidden; }
.fill { display: block; height: 100%; border-radius: 3px; background: #fbbf24; }
.fill[data-tone="warn"] { background: #fb923c; }
.fill[data-tone="bad"] { background: #f43f5e; }

.menu {
  position: fixed; left: 0; top: 0; min-width: 176px; padding: 5px; background: #fffdfb; color: #2a1b3d;
  border: 1px solid #c4b5fd; border-radius: 11px; box-shadow: 0 10px 30px rgba(46, 24, 104, 0.32);
  font: 500 12.5px/1.3 "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif;
  pointer-events: auto; display: none;
}
.menu.show { display: block; }
.item { display: block; width: 100%; padding: 6px 10px; border: 0; background: none; color: inherit; font: inherit; text-align: left; border-radius: 7px; cursor: pointer; }
.item:hover, .item:focus-visible { background: #ede9fe; outline: none; }
.divider { height: 1px; margin: 4px 6px; background: #e9e3fb; }

.panel {
  position: fixed; left: 0; top: 0; width: 292px; max-height: min(78vh, 620px); overflow: auto; padding: 10px 13px 13px; display: none;
  background: #fffdfb; color: #2a1b3d; border: 1px solid #c4b5fd; border-radius: 13px; box-shadow: 0 12px 36px rgba(46, 24, 104, 0.34);
  font: 500 12.5px/1.35 "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif; pointer-events: auto;
}
.panel.show { display: block; }
.panel-head { display: flex; align-items: center; justify-content: space-between; font-size: 13.5px; margin-bottom: 4px; }
.panel-close { border: 0; background: none; color: inherit; font-size: 18px; line-height: 1; padding: 0 4px; cursor: pointer; border-radius: 6px; }
.panel-close:hover { background: #ede9fe; }
.panel-section { margin: 11px 0 5px; font-size: 11px; font-weight: 700; letter-spacing: 0.04em; color: #7c5cd6; }
.field { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 3px 0; }
.field > span { flex: 1 1 auto; }
.field select, .field input[type="number"], .field textarea {
  font: inherit; color: inherit; background: #faf8ff; border: 1px solid #d9cffb; border-radius: 7px; padding: 3px 6px; max-width: 148px;
}
.field input[type="number"] { width: 70px; }
.field input[type="checkbox"] { accent-color: #8b5cf6; width: 15px; height: 15px; }
.field textarea { width: 148px; resize: vertical; }
.panel-note { color: #6b5b95; }
.panel-note + .panel-note { margin-top: 5px; }
.panel-link { color: #7c3aed; margin-right: 12px; }
.update-card { margin: 10px 0; padding: 10px; border: 1px solid #dfd3fa; border-radius: 12px; background: linear-gradient(135deg, #f3edff, #fff3f7); }
.update-title { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }
.update-paw { font-size: 17px; }
.update-version { margin-left: auto; font-size: 10px; color: #786493; }
.update-status { margin: 5px 0 8px; }
.update-reason { margin-bottom: 8px; font-size: 11px; }
.update-button { width: 100%; border: 1px solid #bba0ec; border-radius: 16px; padding: 7px 10px; background: #ede0ff; color: #58308e; font: inherit; font-weight: 700; cursor: pointer; }
.update-button:hover:not(:disabled) { background: #e3cefc; }
.update-button:focus-visible { outline: 2px solid #8b5cf6; outline-offset: 2px; }
.update-button:disabled { cursor: default; opacity: .7; }
`;


// --- rig.js ---
// Live2D-style puppet for painted art: each pose is one texture on a dense mesh with soft weights
// derived from its landmarks. The art is never redrawn or cut up; it only ever bends.
// Coordinates are pose pixels; every pose stands on the same floor, aligned on her eyes.
HAGEMI.STAGE = { w: 700, h: 640, cx: 350 };

HAGEMI.createRig = function createRig(canvas, onLost) {
  const { clamp, smooth, gauss } = HAGEMI.util;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' });
  if (!gl) return null;
  let destroyed = false;
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); if (!destroyed) onLost?.(); });

  const { STAGE, MARGIN } = HAGEMI;
  const CELL = 9;

  const program = gl.createProgram();
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  };
  compile(gl.VERTEX_SHADER, `#version 300 es
    in vec2 position; in vec2 uv; uniform mat3 view; out vec2 vUv;
    void main() { vec3 p = view * vec3(position, 1.0); gl_Position = vec4(p.xy, 0.0, 1.0); vUv = uv; }`);
  // She is usually drawn two to three times smaller than she is painted, and plain trilinear filtering
  // blends in a mip level smaller than the screen, which smears her line art. The bias reads a
  // sharper level; measured against a Lanczos downscale it keeps most of the detail before any
  // shimmer appears (-1 starts to alias). It only acts when shrinking, never when enlarging.
  compile(gl.FRAGMENT_SHADER, `#version 300 es
    precision mediump float; uniform sampler2D tex; uniform float opacity; in vec2 vUv; out vec4 color;
    void main() { color = texture(tex, vUv, -0.75) * opacity; }`);
  gl.linkProgram(program);
  gl.useProgram(program);
  const uniforms = { view: gl.getUniformLocation(program, 'view'), tex: gl.getUniformLocation(program, 'tex'), opacity: gl.getUniformLocation(program, 'opacity') };
  const attribs = { position: gl.getAttribLocation(program, 'position'), uv: gl.getAttribLocation(program, 'uv') };
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  gl.uniform1i(uniforms.tex, 0);
  // Bitmaps are decoded premultiplied and ignore this; the composited body canvas needs it.
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  function makeTexture(bitmap) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  // Coarse alpha grid: culls empty mesh cells and answers "is the cursor on her?".
  function alphaGrid(bitmap) {
    const step = 4, w = Math.ceil(bitmap.width / step), h = Math.ceil(bitmap.height / step);
    const probe = new OffscreenCanvas(w, h);
    const ctx = probe.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    const grid = new Uint8Array(w * h);
    for (let i = 0; i < grid.length; i++) grid[i] = data[i * 4 + 3];
    return { grid, w, h, step };
  }
  const alphaAt = (a, x, y) => {
    const gx = Math.floor(x / a.step), gy = Math.floor(y / a.step);
    return gx < 0 || gy < 0 || gx >= a.w || gy >= a.h ? 0 : a.grid[gy * a.w + gx];
  };
  const cellVisible = (a, x, y) => {
    for (let py = y - 2; py <= y + CELL + 2; py += 4) for (let px = x - 2; px <= x + CELL + 2; px += 4) if (alphaAt(a, px, py) > 0) return true;
    return false;
  };

  function offsetFor(name, info) {
    // Edge poses are cut flat along one side: that side sits exactly on the window border.
    if (name.startsWith('edge_left')) return STAGE.cx;
    if (name.startsWith('edge_right')) return STAGE.cx - info.size[0];
    const mid = info.eyes ? (info.eyes[0][0] + info.eyes[1][0]) / 2 : info.size[0] / 2;
    return STAGE.cx - mid;
  }

  // The tail is its own layer, cut along its ink, so swishing it cannot drag the hair beside it.
  // The body texture has the tail and any white pockets around it removed, with a thin seam under
  // the tail so the join stays invisible at rest.
  function bodyTexture(bitmap, cutBitmap, underBitmap, rect) {
    if (!cutBitmap) return makeTexture(bitmap);
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(cutBitmap, rect[0], rect[1]);
    ctx.globalCompositeOperation = 'source-over';
    if (underBitmap) ctx.drawImage(underBitmap, rect[0], rect[1]);
    return makeTexture(canvas);
  }

  function makeTailLayer(bitmap, info, root) {
    const [x0, y0, w, h] = info.tailRect, step = 6, cols = Math.ceil(w / step) + 1, rows = Math.ceil(h / step) + 1;
    const alpha = alphaGrid(bitmap);
    const used = new Int32Array(cols * rows).fill(-1), points = [], indices = [], edges = [];
    const vertex = (c, r) => {
      const key = r * cols + c;
      if (used[key] < 0) {
        used[key] = points.length / 2;
        points.push(Math.min(c * step, w), Math.min(r * step, h));
      }
      return used[key];
    };
    for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
      let visible = false;
      for (let py = r * step - 2; py <= (r + 1) * step + 2 && !visible; py += 3) for (let px = c * step - 2; px <= (c + 1) * step + 2; px += 3) if (alphaAt(alpha, px, py) > 0) { visible = true; break; }
      if (!visible) continue;
      const a = vertex(c, r), b = vertex(c + 1, r), d = vertex(c, r + 1), e = vertex(c + 1, r + 1);
      indices.push(a, b, d, b, e, d);
      edges.push([a, b], [a, d], [b, e], [d, e]);
    }
    const n = points.length / 2;
    if (!n) return null;
    const rest = new Float32Array(n * 2), uvs = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      rest[i * 2] = points[i * 2] + x0; rest[i * 2 + 1] = points[i * 2 + 1] + y0;
      uvs[i * 2] = points[i * 2] / w; uvs[i * 2 + 1] = points[i * 2 + 1] / h;
    }
    // Distance along the tail, walked over the mesh from the root: a curled tail stays continuous
    // here, where straight-line distance would tear it where it passes close to itself.
    let start = 0, best = Infinity;
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(rest[i * 2] - root[0], rest[i * 2 + 1] - root[1]);
      if (d < best) { best = d; start = i; }
    }
    const links = Array.from({ length: n }, () => []);
    for (const [a, b] of edges) { links[a].push(b); links[b].push(a); }
    const walked = new Float32Array(n).fill(Infinity), queue = [start];
    walked[start] = 0;
    for (let head = 0; head < queue.length; head++) {
      const i = queue[head];
      for (const j of links[i]) {
        if (walked[j] === Infinity) { walked[j] = walked[i] + step; queue.push(j); }
      }
    }
    let longest = 1;
    for (let i = 0; i < n; i++) if (walked[i] !== Infinity && walked[i] > longest) longest = walked[i];
    const along = new Float32Array(n);
    for (let i = 0; i < n; i++) along[i] = walked[i] === Infinity ? 1 : walked[i] / longest;

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, rest.byteLength, gl.DYNAMIC_DRAW);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.enableVertexAttribArray(attribs.position);
    gl.vertexAttribPointer(attribs.position, 2, gl.FLOAT, false, 0, 0);
    const uvBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(attribs.uv);
    gl.vertexAttribPointer(attribs.uv, 2, gl.FLOAT, false, 0, 0);
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(indices), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, uvBuffer, indexBuffer, positionBuffer, count: indices.length, rest, pos: new Float32Array(n * 2), n, along, root: [rest[start * 2], rest[start * 2 + 1]], texture: makeTexture(bitmap) };
  }

  function buildPose(name, bitmap, blinkBitmap, tailBitmap, underBitmap, cutBitmap, info) {
    const width = bitmap.width, height = bitmap.height, offsetX = offsetFor(name, info), alpha = alphaGrid(bitmap);
    const cols = Math.ceil(width / CELL) + 1, rows = Math.ceil(height / CELL) + 1;
    const used = new Int32Array(cols * rows).fill(-1), restList = [], cellIndices = [];
    const vertex = (c, r) => {
      const key = r * cols + c;
      if (used[key] < 0) {
        used[key] = restList.length / 2;
        restList.push(Math.min(c * CELL, width), Math.min(r * CELL, height));
      }
      return used[key];
    };
    for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
      if (!cellVisible(alpha, c * CELL, r * CELL)) continue;
      const a = vertex(c, r), b = vertex(c + 1, r), d = vertex(c, r + 1), e = vertex(c + 1, r + 1);
      cellIndices.push([a, b, d, e, c * CELL, r * CELL]);
    }
    const rest = new Float32Array(restList), n = rest.length / 2;
    const uvs = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { uvs[i * 2] = rest[i * 2] / width; uvs[i * 2 + 1] = rest[i * 2 + 1] / height; }

    const makeBuffers = (uvData, indices) => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.enableVertexAttribArray(attribs.position);
      gl.vertexAttribPointer(attribs.position, 2, gl.FLOAT, false, 0, 0);
      const uvBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, uvData, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(attribs.uv);
      gl.vertexAttribPointer(attribs.uv, 2, gl.FLOAT, false, 0, 0);
      const indexBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(indices), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { vao, uvBuffer, indexBuffer, count: indices.length };
    };
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, rest.byteLength, gl.DYNAMIC_DRAW);
    const allIndices = [];
    for (const [a, b, d, e] of cellIndices) allIndices.push(a, b, d, b, e, d);
    const body = makeBuffers(uvs, allIndices);

    // Blink patch: the painted closed-eye layer, warped by the same mesh.
    let blink = null;
    if (blinkBitmap && info.blink) {
      const [bx, by] = info.blink, bw = blinkBitmap.width, bh = blinkBitmap.height;
      const blinkUv = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) { blinkUv[i * 2] = (rest[i * 2] - bx) / bw; blinkUv[i * 2 + 1] = (rest[i * 2 + 1] - by) / bh; }
      const blinkIndices = [];
      for (const [a, b, d, e, x, y] of cellIndices) if (x + CELL > bx && x < bx + bw && y + CELL > by && y < by + bh) blinkIndices.push(a, b, d, b, e, d);
      blink = { ...makeBuffers(blinkUv, blinkIndices), texture: makeTexture(blinkBitmap) };
    }

    const L = landmarksFor(info, width, height);
    const W = bindWeights(rest, n, L);
    const tail = tailBitmap && info.tail ? makeTailLayer(tailBitmap, info, info.tail[0]) : null;
    return { name, width, height, offsetX, alpha, rest, pos: new Float32Array(n * 2), n, positionBuffer, body, blink, tail, texture: bodyTexture(bitmap, tail && cutBitmap, underBitmap, info.tailRect), L, W };
  }

  // Everything else about her is measured from the eyes.
  function landmarksFor(info, width) {
    const eyes = info.eyes || [[width / 2 - 50, 240], [width / 2 + 50, 240]];
    const mx = (eyes[0][0] + eyes[1][0]) / 2, my = (eyes[0][1] + eyes[1][1]) / 2;
    const gap = Math.max(50, Math.hypot(eyes[1][0] - eyes[0][0], eyes[1][1] - eyes[0][1]));
    const ux = (eyes[1][0] - eyes[0][0]) / gap, uy = (eyes[1][1] - eyes[0][1]) / gap;
    const neck = [mx - uy * gap * 0.78, my + ux * gap * 0.78];
    const crown = [mx + uy * gap * 0.5, my - ux * gap * 0.5];
    return { mx, my, gap, neck, crown, earL: info.earL, earR: info.earR, ahoge: info.ahoge, tail: info.tail || null };
  }

  function bindWeights(rest, n, L) {
    const channel = () => new Float32Array(n);
    const W = { head: channel(), face: channel(), back: channel(), earL: channel(), earR: channel(), ahoge: channel(), hairL: channel(), hairR: channel(), skirt: channel(), legL: channel(), legR: channel(), chest: channel(), spine: channel() };
    const { mx, my, gap, neck, crown } = L;
    const earPivot = tip => (tip ? [tip[0] + (crown[0] - tip[0]) * 0.44, tip[1] + (crown[1] - tip[1]) * 0.44] : null);
    L.earPivotL = earPivot(L.earL);
    L.earPivotR = earPivot(L.earR);
    L.ahogeRoot = L.ahoge ? [L.ahoge[0], L.ahoge[1] + 58] : null;
    const axis = (x, y, px, py, tx, ty, near, far, half) => {
      const dx = tx - px, dy = ty - py, len = Math.hypot(dx, dy) || 1, ax = dx / len, ay = dy / len;
      const qx = x - px, qy = y - py, t = (qx * ax + qy * ay) / len, perp = Math.abs(qx * -ay + qy * ax);
      return smooth(near, far, t) * smooth(half * 1.35, half, perp);
    };
    for (let i = 0; i < n; i++) {
      const x = rest[i * 2], y = rest[i * 2 + 1];
      W.head[i] = 1 - smooth(neck[1] - 22, neck[1] + 23 + 0.22 * Math.abs(x - neck[0]), y);
      W.face[i] = gauss(x, y, mx, my + gap * 0.1, gap, gap * 0.66);
      W.back[i] = smooth(gap * 1.25, gap * 1.95, Math.hypot(x - crown[0], y - crown[1])) * smooth(neck[1] + 8, neck[1] - 85, y);
      if (L.earL) W.earL[i] = axis(x, y, L.earPivotL[0], L.earPivotL[1], L.earL[0], L.earL[1], -0.1, 0.55, gap * 0.48);
      if (L.earR) W.earR[i] = axis(x, y, L.earPivotR[0], L.earPivotR[1], L.earR[0], L.earR[1], -0.1, 0.55, gap * 0.48);
      if (L.ahoge && y < L.ahogeRoot[1] + 2 && Math.abs(x - L.ahoge[0]) < 56) W.ahoge[i] = smooth(4, 60, Math.hypot(x - L.ahogeRoot[0], y - L.ahogeRoot[1]));
      const torso = gauss(x, y, mx, neck[1] + 100, gap * 0.95, gap * 1.1);
      W.hairL[i] = smooth(neck[1] - 115, neck[1] + 85, y) * smooth(mx - gap * 0.42, mx - gap * 1.2, x) * (1 - torso) * smooth(560, 500, y);
      W.hairR[i] = smooth(neck[1] - 115, neck[1] + 85, y) * smooth(mx + gap * 0.42, mx + gap * 1.2, x) * (1 - torso) * smooth(560, 500, y);
      W.skirt[i] = smooth(430, 515, y) * smooth(575, 530, y);
      const legs = smooth(505, 600, y);
      W.legL[i] = x < mx ? legs : 0;
      W.legR[i] = x >= mx ? legs : 0;
      W.chest[i] = gauss(x, y, mx, neck[1] + 65, gap * 0.8, gap * 0.52);
      W.spine[i] = smooth(495, 360, y);
    }
    return W;
  }

  const rotateAround = (q, px, py, angle) => {
    if (!angle) return;
    const c = Math.cos(angle), s = Math.sin(angle), dx = q.x - px, dy = q.y - py;
    q.x = px + dx * c - dy * s;
    q.y = py + dx * s + dy * c;
  };

  function deform(pose, P, t) {
    const { rest, pos, n, W, L, height, offsetX } = pose, q = { x: 0, y: 0 };
    const liftFar = P.hairLift * 15, spreadFar = P.hairLift * 9, { neck, mx } = L;
    for (let i = 0; i < n; i++) {
      q.x = rest[i * 2]; q.y = rest[i * 2 + 1];
      const hl = W.hairL[i], hr = W.hairR[i];
      if (hl) {
        q.x += hl * (P.hairSwayL + P.hairWave * Math.sin(q.y * 0.021 + t * 1.15) + P.hairWave * 0.5 * Math.sin(q.y * 0.047 - t * 0.8) - spreadFar);
        q.y -= hl * (liftFar + P.hairWave * 0.35 * Math.sin(q.x * 0.03 + t * 0.9));
      }
      if (hr) {
        q.x += hr * (P.hairSwayR + P.hairWave * Math.sin(q.y * 0.023 + t * 1.05 + 1.6) + P.hairWave * 0.5 * Math.sin(q.y * 0.05 - t * 0.7 + 2.2) + spreadFar);
        q.y -= hr * (liftFar + P.hairWave * 0.35 * Math.sin(q.x * 0.03 + t * 0.85 + 1));
      }
      if (W.earL[i]) rotateAround(q, L.earPivotL[0], L.earPivotL[1], P.earL * W.earL[i]);
      if (W.earR[i]) rotateAround(q, L.earPivotR[0], L.earPivotR[1], P.earR * W.earR[i]);
      if (W.ahoge[i]) rotateAround(q, L.ahogeRoot[0], L.ahogeRoot[1], P.ahoge * W.ahoge[i]);
      if (W.skirt[i]) { q.x += W.skirt[i] * P.skirt; q.y -= W.skirt[i] * P.hairLift * 3; }
      if (W.legL[i]) q.x += W.legL[i] * P.kick * Math.sin(t * 5.5);
      if (W.legR[i]) q.x += W.legR[i] * P.kick * Math.sin(t * 5.5 + Math.PI);
      if (W.chest[i]) q.y -= W.chest[i] * P.breath;
      // Head turn parallax: features slide one way, the far hair the other.
      if (W.face[i]) { q.x += W.face[i] * P.lookX * 6; q.y += W.face[i] * P.lookY * 4; }
      if (W.back[i]) { q.x -= W.back[i] * P.lookX * 3; q.y -= W.back[i] * P.lookY * 1.8; }
      if (W.head[i]) {
        rotateAround(q, neck[0], neck[1], P.head * W.head[i]);
        q.y += W.head[i] * P.nod;
      }
      if (W.spine[i]) rotateAround(q, mx, 490, P.lean * W.spine[i]);
      // Squash and stretch from the soles.
      q.x = mx + (q.x - mx) * (1 - P.squash * 0.55);
      q.y = height + (q.y - height) * (1 + P.squash);
      pos[i * 2] = q.x + offsetX;
      pos[i * 2 + 1] = q.y;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, pose.positionBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
  }

  // The swish starts at the root and whips out to the tip, so the seam at the body never opens.
  function deformTail(pose, P) {
    const { tail, L, height, offsetX } = pose, { rest, pos, n, along, root } = tail, q = { x: 0, y: 0 };
    const followX = smooth(430, 515, root[1]) * smooth(575, 530, root[1]) * P.skirt;
    for (let i = 0; i < n; i++) {
      q.x = rest[i * 2]; q.y = rest[i * 2 + 1];
      const u = along[i], wave = P.tailAmp * Math.sin(P.tailPhase - u * 3.2);
      rotateAround(q, root[0], root[1], (wave * 0.72 + P.tailBase + P.tailSpring) * u * (0.35 + u * 0.65));
      q.x += followX;
      q.x = L.mx + (q.x - L.mx) * (1 - P.squash * 0.55);
      q.y = height + (q.y - height) * (1 + P.squash);
      pos[i * 2] = q.x + offsetX;
      pos[i * 2 + 1] = q.y;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, tail.positionBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
  }

  const matrix = new Float32Array(9);
  function setView(pixelRatio, scale, P) {
    const cw = canvas.width, ch = canvas.height, k = scale * pixelRatio;
    const pivotX = STAGE.cx, pivotY = 400, c = Math.cos(P.rot), s = Math.sin(P.rot);
    const originX = (MARGIN + pivotX + P.shiftX) * k, originY = (MARGIN + pivotY + P.bob + P.shiftY) * k;
    matrix[0] = (c * k * 2) / cw; matrix[1] = (-s * k * 2) / ch; matrix[2] = 0;
    matrix[3] = (-s * k * 2) / cw; matrix[4] = (-c * k * 2) / ch; matrix[5] = 0;
    matrix[6] = ((originX - (c * pivotX - s * pivotY) * k) * 2) / cw - 1;
    matrix[7] = 1 - ((originY - (s * pivotX + c * pivotY) * k) * 2) / ch;
    matrix[8] = 1;
    gl.uniformMatrix3fv(uniforms.view, false, matrix);
  }

  function drawMesh(mesh, texture, opacity) {
    if (opacity <= 0.002 || !mesh.count) return;
    gl.uniform1f(uniforms.opacity, opacity);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.bindVertexArray(mesh.vao);
    gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(null);
  }

  function freePose(pose) {
    gl.deleteTexture(pose.texture);
    gl.deleteBuffer(pose.positionBuffer);
    for (const mesh of [pose.body, pose.blink]) {
      if (!mesh) continue;
      gl.deleteBuffer(mesh.uvBuffer);
      gl.deleteBuffer(mesh.indexBuffer);
      gl.deleteVertexArray(mesh.vao);
    }
    if (pose.blink) gl.deleteTexture(pose.blink.texture);
    if (pose.tail) {
      gl.deleteTexture(pose.tail.texture);
      gl.deleteBuffer(pose.tail.positionBuffer);
      gl.deleteBuffer(pose.tail.uvBuffer);
      gl.deleteBuffer(pose.tail.indexBuffer);
      gl.deleteVertexArray(pose.tail.vao);
    }
  }

  return {
    buildPose,
    freePose,
    resize(width, height) {
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      gl.viewport(0, 0, width, height);
    },
    // Crossfade: the new pose fades in over the old so she is never see-through mid-change.
    draw(current, previous, fade, P, t, blink, pixelRatio, scale) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      setView(pixelRatio, scale, P);
      const opacity = P.opacity;
      if (previous && fade < 1) {
        deform(previous, P, t);
        const fading = opacity * clamp((1 - fade) * 2.2, 0, 1);
        drawMesh(previous.body, previous.texture, fading);
        if (previous.tail) { deformTail(previous, P); drawMesh(previous.tail, previous.tail.texture, fading); }
      }
      if (current) {
        deform(current, P, t);
        const showing = opacity * clamp(fade * 1.8, 0, 1);
        drawMesh(current.body, current.texture, showing);
        if (current.blink && fade >= 1) drawMesh(current.blink, current.blink.texture, opacity * blink);
        if (current.tail) { deformTail(current, P); drawMesh(current.tail, current.tail.texture, showing); }
      }
    },
    // Is this art-space point on her? For click-through in the empty parts of her box.
    opaqueAt(pose, stageX, stageY) {
      if (!pose) return false;
      const x = stageX - pose.offsetX, y = stageY;
      for (const [dx, dy] of [[0, 0], [-5, 0], [5, 0], [0, -5], [0, 5]]) if (alphaAt(pose.alpha, x + dx, y + dy) > 40) return true;
      return false;
    },
    destroy() {
      destroyed = true;
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    },
  };
};


// --- fx.js ---
// Soft particles, her dish of dried fish (quota) and mini clones (subagents). Clones are the real art
// scaled down; particles stay small, round and pastel so the painted pose keeps the spotlight.
HAGEMI.createFx = function createFx(backCanvas, frontCanvas) {
  const { clamp, rand, lerp } = HAGEMI.util;
  const { STAGE } = HAGEMI;
  const back = backCanvas.getContext('2d'), front = frontCanvas.getContext('2d');
  const OUTLINE = '#2f2a6e';
  let particles = [];

  const star = (ctx, x, y, r, inner = 0.3) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2, d = i % 2 ? r * inner : r;
      ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.closePath();
  };
  const heart = (ctx, x, y, r) => {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.95);
    ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.75, y - r * 1.1, x, y - r * 0.35);
    ctx.bezierCurveTo(x + r * 0.75, y - r * 1.1, x + r * 1.5, y - r * 0.1, x, y + r * 0.95);
    ctx.closePath();
  };

  // One 小鱼干: curled from drying, silver back, warm belly, inked like the rest of her world.
  function fish(ctx, x, y, length, angle, flip) {
    const k = length / 62;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(flip ? -k : k, k);
    const body = () => {
      ctx.beginPath();
      ctx.moveTo(-31, 2);
      ctx.bezierCurveTo(-25, -10, -6, -13, 10, -7);
      ctx.quadraticCurveTo(16, -4.5, 20, -2);
      ctx.quadraticCurveTo(26, -7, 33, -11);
      ctx.quadraticCurveTo(29, -1, 33, 8);
      ctx.quadraticCurveTo(25, 5, 20, 2);
      ctx.quadraticCurveTo(14, 6, 8, 7.5);
      ctx.bezierCurveTo(-8, 11.5, -24, 10, -31, 2);
      ctx.closePath();
    };
    body();
    const skin = ctx.createLinearGradient(0, -12, 0, 11);
    skin.addColorStop(0, '#7d86bd');
    skin.addColorStop(0.42, '#c9cee8');
    skin.addColorStop(0.72, '#f7e6bf');
    skin.addColorStop(1, '#e8b877');
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.save();
    body();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -6);
    ctx.quadraticCurveTo(0, -9, 10, -4.5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(47, 42, 110, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.quadraticCurveTo(-12, 0, -15, 7);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-22.5, -1, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-22.8, -0.8, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // All that is left of the last one.
  function fishbone(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.08);
    ctx.lineCap = 'round';
    for (const [width, color] of [[4.4, OUTLINE], [2, '#f2eeff']]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(17, 0);
      for (const rib of [-8, -1, 6]) { ctx.moveTo(rib + 2, -6); ctx.lineTo(rib - 1, 6); }
      ctx.moveTo(17, 0); ctx.lineTo(23, -5);
      ctx.moveTo(17, 0); ctx.lineTo(23, 5);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.quadraticCurveTo(-20, -7, -14, -3);
    ctx.lineTo(-14, 3);
    ctx.quadraticCurveTo(-20, 7, -24, 0);
    ctx.closePath();
    ctx.fillStyle = '#f2eeff';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  const KINDS = {
    fish(ctx, p) { fish(ctx, 0, 0, p.size, 0, p.flip); },
    star(ctx, p) {
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.45, p.color);
      glow.addColorStop(1, p.color);
      star(ctx, 0, 0, p.size);
      ctx.fillStyle = glow;
      ctx.fill();
    },
    heart(ctx, p) {
      heart(ctx, 0, 0, p.size);
      const fill = ctx.createLinearGradient(0, -p.size, 0, p.size);
      fill.addColorStop(0, '#ffb3cb');
      fill.addColorStop(1, p.color);
      ctx.fillStyle = fill;
      ctx.fill();
    },
    text(ctx, p) {
      ctx.font = `700 ${p.size}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#ffffffd0';
      ctx.strokeText(p.text, 0, 0);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, 0, 0);
    },
    confetti(ctx, p) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.roundRect(-p.size / 2, -p.size / 4, p.size, p.size / 2, p.size / 6);
      ctx.fill();
    },
    drop(ctx, p) {
      const fill = ctx.createLinearGradient(0, -p.size, 0, p.size);
      fill.addColorStop(0, '#ffffffc0');
      fill.addColorStop(0.5, p.color);
      fill.addColorStop(1, p.color);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.quadraticCurveTo(p.size, p.size * 0.4, 0, p.size);
      ctx.quadraticCurveTo(-p.size, p.size * 0.4, 0, -p.size);
      ctx.fill();
    },
    puff(ctx, p) {
      const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
      fill.addColorStop(0, p.color);
      fill.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    },
  };
  const PALETTE = ['#b79cff', '#8fd8ff', '#ffb3d9', '#ffe08a', '#d4c4ff', '#a8f0e4'];

  function emit(kind, x, y, options = {}) {
    if (particles.length > 160) return;
    particles.push({
      kind, x, y,
      vx: options.vx ?? 0, vy: options.vy ?? 0, ax: options.ax ?? 0, ay: options.ay ?? 0,
      life: 0, ttl: options.ttl ?? 1.4,
      size: options.size ?? 10, spin: options.spin ?? 0, angle: options.angle ?? 0,
      color: options.color ?? PALETTE[(Math.random() * PALETTE.length) | 0],
      text: options.text, flip: options.flip, drag: options.drag ?? 0, front: options.front !== false, wobble: options.wobble ?? 0, phase: Math.random() * 6.28,
    });
  }

  const BURSTS = {
    confetti(x, y, n = 36) {
      for (let i = 0; i < n; i++) emit('confetti', x, y - 120, { vx: rand(-260, 260), vy: rand(-380, -90), ay: 300, ttl: rand(1.1, 2.1), size: rand(10, 18), spin: rand(-9, 9), drag: 0.7 });
      for (let i = 0; i < 10; i++) emit('star', x, y - 120, { vx: rand(-210, 210), vy: rand(-290, -60), ay: 130, ttl: rand(0.9, 1.5), size: rand(9, 17), spin: rand(-5, 5), drag: 0.9 });
    },
    sparkles(x, y, n = 12) {
      for (let i = 0; i < n; i++) emit('star', x + rand(-190, 190), y + rand(-300, 120), { vy: rand(-46, -14), ttl: rand(0.7, 1.4), size: rand(7, 15), spin: rand(-3, 3) });
    },
    hearts(x, y, n = 6) {
      for (let i = 0; i < n; i++) emit('heart', x + rand(-110, 110), y - 230 + rand(-30, 30), { vy: rand(-92, -46), vx: rand(-22, 22), ttl: rand(1.1, 1.9), size: rand(10, 16), color: '#fb7199', wobble: 26 });
    },
    sweat(x, y, n = 6) {
      for (let i = 0; i < n; i++) emit('drop', x + 90, y - 250, { vx: rand(40, 170), vy: rand(-150, -30), ay: 480, ttl: 0.75, size: rand(5, 9), color: '#8dd0f7' });
    },
    steam(x, y, n = 12) {
      for (const side of [-1, 1]) for (let i = 0; i < n / 2; i++) emit('puff', x + side * 130, y - 260, { vx: side * rand(40, 130), vy: rand(-100, -40), ttl: rand(0.5, 1), size: rand(12, 24), color: 'rgba(255,255,255,0.85)', drag: 1.4 });
    },
    dust(x, y, n = 10) {
      for (let i = 0; i < n; i++) emit('puff', x + rand(-110, 110), y + 230, { vx: rand(-80, 80), vy: rand(-30, -5), ttl: rand(0.4, 0.8), size: rand(9, 18), color: 'rgba(190,180,230,0.6)', drag: 1.6 });
    },
    fish(x, y, n = 16) {
      for (let i = 0; i < n; i++) emit('fish', x + rand(-190, 190), y - 340 + rand(-40, 20), { vy: rand(40, 170), ay: 340, ttl: rand(0.9, 1.5), size: rand(44, 66), spin: rand(-4, 4), angle: rand(-1, 1), flip: i % 2 === 0, front: i % 2 === 0 });
    },
    notes(x, y, n = 4) {
      for (let i = 0; i < n; i++) emit('text', x + rand(-130, 130), y - 250, { text: Math.random() < 0.5 ? '♪' : '♫', size: rand(24, 32), vy: rand(-70, -30), wobble: 24, ttl: rand(1.1, 1.8), color: '#8b6bf0' });
    },
  };

  function stepParticles(dt, t) {
    const alive = [];
    for (const p of particles) {
      p.life += dt;
      if (p.life >= p.ttl) continue;
      p.vx += p.ax * dt; p.vy += p.ay * dt;
      if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; }
      p.x += p.vx * dt + (p.wobble ? Math.cos(t * 3 + p.phase) * p.wobble * dt : 0);
      p.y += p.vy * dt;
      p.angle += p.spin * dt;
      alive.push(p);
    }
    particles = alive;
  }
  function drawParticles(ctx, frontLayer) {
    for (const p of particles) {
      if (p.front !== frontLayer) continue;
      const fade = clamp((p.ttl - p.life) / (p.ttl * 0.3), 0, 1), grow = clamp(p.life / 0.12, 0, 1);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.scale(grow, grow);
      ctx.globalAlpha = fade;
      KINDS[p.kind](ctx, p);
      ctx.restore();
    }
  }

  // ---- Her dish of dried fish: quota is 小鱼干, and the pile is the meter ---------------------
  const stash = { show: 0, target: 0, level: 1, label: '' };
  // Lowest row first: as quota drains, the top of the pile goes before the bottom.
  const PILE = [[-27, -8, 0.32, 0.9], [-6, -12, -0.2, 1], [17, -8, 0.14, 0.95], [32, -6, -0.46, 0.8], [-17, -21, -0.42, 0.95], [7, -24, 0.3, 1], [25, -19, -0.2, 0.88], [-5, -34, 0.5, 0.92], [13, -36, -0.36, 0.86]];
  function drawStash(ctx, dt, t) {
    stash.show = lerp(stash.show, stash.target, 1 - Math.exp(-dt * 7));
    if (stash.show < 0.01) return;
    ctx.save();
    ctx.translate(STAGE.cx - 268 + Math.sin(t * 1.1) * 5, 205 + Math.sin(t * 1.7) * 8);
    ctx.rotate(Math.sin(t * 0.9) * 0.04);
    const pop = stash.show * (1 + 0.14 * Math.sin(stash.show * Math.PI));
    ctx.scale(pop * 1.42, pop * 1.42);
    ctx.globalAlpha = clamp(stash.show * 1.4, 0, 1);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Inside of the bowl.
    ctx.beginPath();
    ctx.ellipse(0, -2, 47, 13, 0, 0, Math.PI * 2);
    const inside = ctx.createLinearGradient(0, -15, 0, 11);
    inside.addColorStop(0, '#574a9c');
    inside.addColorStop(1, '#8a78d4');
    ctx.fillStyle = inside;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    const count = stash.level <= 0.001 ? 0 : Math.max(1, Math.ceil(stash.level * PILE.length));
    if (!count) fishbone(ctx, 2, -3);
    for (let i = count - 1; i >= 0; i--) {
      const [x, y, angle, size] = PILE[i];
      fish(ctx, x, y + Math.sin(t * 2 + i) * 0.5, 52 * size, angle, i % 2 === 0);
    }
    // Front wall of the bowl hides the bottom of the pile.
    ctx.beginPath();
    ctx.moveTo(-47, -2);
    ctx.bezierCurveTo(-44, 8, -44, 22, -30, 31);
    ctx.quadraticCurveTo(0, 37, 30, 31);
    ctx.bezierCurveTo(44, 22, 44, 8, 47, -2);
    ctx.bezierCurveTo(30, 16, -30, 16, -47, -2);
    ctx.closePath();
    const wall = ctx.createLinearGradient(0, -2, 0, 36);
    wall.addColorStop(0, '#fbf8ff');
    wall.addColorStop(0.55, '#d9cdfb');
    wall.addColorStop(1, '#a896ee');
    ctx.fillStyle = wall;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // A soft shine and her star on the bowl.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-36, 11);
    ctx.quadraticCurveTo(-30, 20, -21, 25);
    ctx.stroke();
    if (stash.label) {
      ctx.font = '700 15px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.4;
      ctx.strokeStyle = '#ffffffd8';
      ctx.strokeText(stash.label, 2, 21);
      ctx.fillStyle = OUTLINE;
      ctx.fillText(stash.label, 2, 21);
    }
    ctx.restore();
  }

  // ---- Mini clones: one tiny Hagemi per running subagent ----------------------------------
  let clones = [], cloneImage = null;
  function drawClones(ctx, dt, t, frontLayer) {
    if (!cloneImage) return;
    for (const clone of clones) {
      clone.show = lerp(clone.show, clone.target, 1 - Math.exp(-dt * 6));
      const angle = t * clone.speed + clone.phase;
      const depth = Math.sin(angle);
      if ((depth > 0) !== frontLayer) continue;
      const x = STAGE.cx + Math.cos(angle) * 320, y = 370 + depth * 70 + Math.sin(t * 3 + clone.phase) * 12;
      const height = (118 + depth * 20) * clone.show;
      if (height < 3) continue;
      const width = height * (cloneImage.width / cloneImage.height);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t * 2 + clone.phase) * 0.14);
      ctx.globalAlpha = clamp(clone.show * 1.4, 0, 1);
      ctx.drawImage(cloneImage, -width / 2, -height / 2, width, height);
      ctx.restore();
    }
    clones = clones.filter(clone => clone.target || clone.show > 0.02);
  }

  let zTimer = 0;
  return {
    burst(name, x, y, ...rest) { if (BURSTS[name]) BURSTS[name](x, y, ...rest); },
    setStash(value) {
      stash.target = value ? 1 : 0;
      if (value) { stash.level = clamp(value.level, 0, 1); stash.label = value.label || ''; }
    },
    setCloneImage(bitmap) { cloneImage = bitmap; },
    setClones(count) {
      while (clones.length < count) clones.push({ show: 0, target: 1, phase: Math.random() * 6.28, speed: rand(0.45, 0.75) * (Math.random() < 0.5 ? -1 : 1) });
      clones.forEach((clone, index) => { clone.target = index < count ? 1 : 0; });
    },
    resize(width, height) {
      for (const canvas of [backCanvas, frontCanvas]) if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    },
    draw(dt, t, k, marginPx, pose) {
      stepParticles(dt, t);
      if (pose.sleeping) {
        zTimer -= dt;
        if (zTimer <= 0) {
          zTimer = 1.25;
          emit('text', STAGE.cx + 130, 150, { text: 'z', size: rand(26, 40), vy: -34, vx: 22, wobble: 16, ttl: 2.2, color: '#7f70e8' });
        }
      }
      for (const [ctx, isFront] of [[back, false], [front, true]]) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.setTransform(k, 0, 0, k, marginPx + pose.shiftX * k, marginPx + (pose.bob * 0.5 + pose.shiftY) * k);
        drawClones(ctx, dt, t, isFront);
        drawParticles(ctx, isFront);
        if (isFront) drawStash(ctx, dt, t);
      }
    },
    clear() { particles = []; clones = []; },
  };
};


// --- behavior.js ---
// Decides which painted pose she wears and how it moves. Poses carry the expression and the
// story; parameters, gestures and springs keep the art breathing between them.
HAGEMI.REST = {
  rot: 0, squash: 0, bob: 0, shiftX: 0, shiftY: 0, lean: 0, head: 0, nod: 0, lookX: 0, lookY: 0,
  earL: 0, earR: 0, ahoge: 0, hairSwayL: 0, hairSwayR: 0, hairWave: 2.2, hairLift: 0.2,
  tailBase: 0, tailAmp: 0.1, tailFreq: 0.55, tailSpring: 0, kick: 0, skirt: 0, breath: 1, opacity: 1,
};

// `pose` is a name, or a list to rotate through every `swap` seconds.
HAGEMI.STATES = {
  idle: { pose: ['idle', 'idle-2', 'idle-3'], swap: 34, float: 0.45 },
  listening: { pose: 'listening', lookY: 0.4, tailAmp: 0.18, tailFreq: 0.95, earL: -0.06, earR: 0.06, float: 0.35 },
  thinking: { pose: 'thinking', tailAmp: 0.09, tailFreq: 0.4, float: 0.35, head: -0.015, sway: 0.012 },
  deepthink: { pose: 'thinking', tailAmp: 0.06, tailFreq: 0.3, float: 0.15, sway: 0.03, breath: 0.7 },
  reading: { pose: 'reading', tailAmp: 0.09, float: 0.25, nodRate: 0.32, nodSize: 1.8 },
  writing: { pose: 'writing', tailAmp: 0.18, tailFreq: 1, float: 0.2, nodRate: 1.4, nodSize: 1.5 },
  running: { pose: 'running', tailAmp: 0.26, tailFreq: 1.5, float: 0.2, bounce: 7, bounceRate: 3.2 },
  searching: { pose: 'searching', tailAmp: 0.18, tailFreq: 0.9, float: 0.3, sway: 0.03, lookSweep: 0.7 },
  drawing: { pose: 'drawing', tailAmp: 0.24, tailFreq: 1.2, float: 0.3, sway: 0.022 },
  delegating: { pose: 'delegating', tailAmp: 0.22, tailFreq: 1, float: 0.45 },
  compacting: { pose: 'compact', tailAmp: 0.08, float: 0, squeeze: 0.02 },
  asking: { pose: 'asking', tailAmp: 0.3, tailFreq: 1.5, float: 0.3, bounce: 5, bounceRate: 2.4, earL: -0.08, earR: 0.08 },
  busy: { pose: ['busy_left', 'busy_right'], swap: 3.6, tailAmp: 0.26, tailFreq: 1.4, float: 0.15 },
  swamped: { pose: ['swamped_left', 'swamped_right'], swap: 1.5, tailAmp: 0.44, tailFreq: 2.1, wobble: 0.04, float: 0.1 },
  tired: { pose: 'tired', hairLift: 0, tailAmp: 0.05, tailFreq: 0.28, float: 0.05, ahoge: 0.26, earL: 0.1, earR: -0.1, breath: 0.8 },
  exhausted: { pose: 'tired', rot: 0.2, hairLift: 0.5, hairWave: 1.2, tailBase: 0.2, tailAmp: 0.02, tailFreq: 0.16, float: 0.75, ahoge: 0.6, earL: 0.22, earR: -0.22, stash: true, breath: 0.5 },
  resetSoon: { pose: 'forgiven', tailAmp: 0.36, tailFreq: 1.5, float: 0.45, bounce: 4, bounceRate: 2.2, stash: true },
  sleeping: { pose: 'sleeping', float: 0.8, hairWave: 1.3, tailAmp: 0.04, tailFreq: 0.14, breath: 2.1, sleeping: true, rot: 0.03, noBlink: true },
  dragged: { pose: 'surprised', kick: 5, hairWave: 3, tailAmp: 0.22, tailFreq: 1.1, float: 0, noFidget: true },
  dizzy: { pose: 'dizzy', wobble: 0.12, float: 0.1, tailAmp: 0.2, tailFreq: 1 },
  petted: { pose: 'pat', tailAmp: 0.3, tailFreq: 0.6, float: 0.4, nodRate: 1.1, nodSize: 2.2, earL: 0.1, earR: -0.1 },
  coaxed: { pose: 'coaxed', tailAmp: 0.24, tailFreq: 0.7, float: 0.35 },
  annoyed: { pose: 'annoyed', tailAmp: 0.3, tailFreq: 1.9, float: 0.12 },
  puffed: { pose: 'puffed', tailAmp: 0.46, tailFreq: 2.4, float: 0.08, squeeze: 0.012 },
  redhot: { pose: 'redhot', tailAmp: 0.6, tailFreq: 3, float: 0.05, shake: 2.4 },
  sulk: { pose: 'sulk', tailAmp: 0.14, tailFreq: 0.66, float: 0.03, noFidget: true },
  forgiven: { pose: 'forgiven', tailAmp: 0.3, tailFreq: 0.9, float: 0.4 },
  happy: { pose: 'happy', tailAmp: 0.34, tailFreq: 1.3, float: 0.45 },
  proud: { pose: 'proud', tailAmp: 0.3, tailFreq: 1.1, float: 0.5 },
  oops: { pose: 'oops', tailAmp: 0.2, tailFreq: 1.4, float: 0.1 },
  surprised: { pose: 'surprised', tailAmp: 0.34, tailFreq: 1.6, float: 0.2 },
  hum: { pose: 'hum', tailAmp: 0.18, tailFreq: 0.6, float: 0.5, nodRate: 0.9, nodSize: 2.4, sway: 0.025 },
  float: { pose: 'float', float: 1, hairLift: 0.3, hairWave: 3.4, kick: 2.4, rot: -0.04, tailBase: -0.1, tailAmp: 0.14, tailFreq: 0.4 },
  stretch: { pose: 'stretch', tailAmp: 0.2, float: 0.3, squeeze: -0.03 },
  yawn: { pose: 'yawn', tailAmp: 0.06, tailFreq: 0.3, float: 0.2 },
  gift: { pose: 'update', tailAmp: 0.34, tailFreq: 1.4, float: 0.45, bounce: 8, bounceRate: 2.4 },
  bye: { pose: 'bye', tailAmp: 0.2, float: 0.3 },
  dockLeft: { pose: 'edge_left', float: 0, tailAmp: 0.06, tailFreq: 0.4, docked: true, hairWave: 1.2 },
  dockLeftPeek: { pose: 'edge_left_peek', float: 0, tailAmp: 0.14, tailFreq: 0.8, docked: true, hairWave: 1.4 },
  dockRight: { pose: 'edge_right', float: 0, tailAmp: 0.06, tailFreq: 0.4, docked: true, hairWave: 1.2 },
  dockRightPeek: { pose: 'edge_right_peek', float: 0, tailAmp: 0.14, tailFreq: 0.8, docked: true, hairWave: 1.4 },
};

for (const scene of ['greet_morning', 'greet_noon', 'greet_afternoon', 'greet_evening', 'greet_night', 'greet_dawn', 'fest_halloween', 'fest_christmas', 'fest_newyear', 'fest_spring', 'fest_lantern', 'fest_dragonboat', 'fest_midautumn', 'fest_national']) {
  HAGEMI.STATES[scene] = { pose: scene, tailAmp: 0.24, tailFreq: 1, float: 0.4 };
}

// Which painted face a remark calls for.
HAGEMI.MOODS = {
  happy: 'happy', smug: 'proud', proud: 'proud', love: 'petted', excited: 'gift', surprised: 'surprised',
  worried: 'oops', sad: 'tired', angry: 'puffed', sleepy: 'yawn', thinking: 'thinking', embarrassed: 'coaxed', wink: 'proud', shocked: 'oops',
};

const easeInOut = p => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
const hump = p => Math.sin(Math.PI * p);
const GESTURES = {
  hop: { ms: 620, run(p, a) { a.bob -= 62 * hump(p); a.squash += p < 0.16 ? -0.09 * hump(p / 0.16) : p > 0.84 ? -0.07 * hump((1 - p) / 0.16) : 0.035; a.hairLift += 0.6 * hump(p); } },
  bounce: { ms: 1180, run(p, a) { const q = p * 2 % 1, big = p < 0.5 ? 1 : 0.62; a.bob -= 64 * big * hump(q); a.squash += q < 0.14 ? -0.08 * hump(q / 0.14) : q > 0.86 ? -0.06 * hump((1 - q) / 0.14) : 0.03; a.hairLift += 0.55 * hump(q); } },
  spin: { ms: 1100, noMotion: true, run(p, a) { a.rot += easeInOut(p) * Math.PI * 2; a.bob -= 92 * hump(p); a.hairLift += 1.1 * hump(p); a.squash += 0.04 * hump(p); } },
  shiver: { ms: 720, run(p, a, t) { a.shiftX += Math.sin(t * 74) * 3.6 * (1 - p); } },
  nod: { ms: 760, run(p, a) { a.nod += 9 * Math.sin(p * Math.PI * 4) * (1 - p * 0.4); } },
  shake: { ms: 800, run(p, a) { a.head += 0.1 * Math.sin(p * Math.PI * 6) * (1 - p); a.lookX += 0.8 * Math.sin(p * Math.PI * 6) * (1 - p); } },
  earFlick: { ms: 340, run(p, a) { a.earR += 0.3 * hump(p); } },
  earFlickL: { ms: 340, run(p, a) { a.earL -= 0.3 * hump(p); } },
  tailSwish: { ms: 1100, run(p, a) { const e = hump(p); a.tailAmp += 0.5 * e; a.tailFreq += 1 * e; } },
  lookAround: { ms: 2600, run(p, a) { const e = Math.min(1, Math.min(p, 1 - p) * 5); a.lookX += Math.sin(p * Math.PI * 3) * 0.95 * e; a.lookY -= 0.2 * e; a.head += Math.sin(p * Math.PI * 3) * 0.04 * e; } },
  gasp: { ms: 540, run(p, a) { const e = hump(p); a.squash += 0.07 * e; a.shiftY -= 22 * e; a.ahoge -= 0.22 * e; a.tailSpring -= 0.3 * e; } },
  recoil: { ms: 520, run(p, a) { const e = hump(p); a.shiftX -= 18 * e; a.lean -= 0.06 * e; a.head -= 0.08 * e; } },
  squish: { ms: 460, run(p, a) { a.squash -= 0.09 * hump(p); } },
  pop: { ms: 300, soft: true, run(p, a) { a.squash += 0.035 * Math.sin(p * Math.PI * 2) * (1 - p); } },
  drift: { ms: 5200, run(p, a) { const e = hump(p); a.shiftY -= 38 * e; a.hairLift += 0.85 * e; a.kick += 2.6 * e; a.rot += Math.sin(p * Math.PI * 2) * 0.07; a.tailBase -= 0.1 * e; } },
  flop: { ms: 900, run(p, a) { const e = hump(p); a.squash -= 0.07 * e; a.ahoge += 0.45 * e; a.head += 0.08 * e; } },
  talk: { ms: 340, soft: true, run(p, a) { a.nod += 2.2 * hump(p); a.squash += 0.008 * hump(p); } },
  leave: { ms: 1300, run(p, a) { a.opacity -= Math.max(0, p - 0.5) * 2; a.shiftY -= p * p * 70; a.hairLift += p; } },
};

HAGEMI.createAnimator = function createAnimator(fx) {
  const { lerp, rand, clamp } = HAGEMI.util;
  const P = { ...HAGEMI.REST }, target = { ...HAGEMI.REST };
  const zero = Object.fromEntries(Object.keys(HAGEMI.REST).map(key => [key, 0]));
  let state = 'idle', overrideState = null, overrideUntil = 0, overrideThen = null;
  let mood = { quota: 'ok', late: false, stashLevel: null, stashLabel: '', subagents: 0, showStash: false };
  let gestures = [];
  let poseIndex = 0, poseClock = 0, lastPoseState = null;
  // Accumulated, never computed as time * frequency: with that, easing the frequency after a state
  // change sweeps the phase at a rate proportional to her uptime, which reads as violent shaking.
  let tailPhase = 0;
  let blink = 0, blinkStage = 0, blinkClock = 0, nextBlink = rand(1.5, 4), doubleBlink = false;
  let nextFidget = rand(9, 18), reducedMotion = false, talking = false, talkClock = 0;
  const springs = { hairL: [0, 0], hairR: [0, 0], ahoge: [0, 0], tail: [0, 0], skirt: [0, 0] };
  const stepSpring = (s, goal, k, c, dt) => { s[1] += (goal - s[0]) * k * dt - s[1] * c * dt; s[0] += s[1] * dt; return s[0]; };

  function play(name) {
    const gesture = GESTURES[name];
    if (!gesture || (reducedMotion && gesture.noMotion)) return;
    gestures = gestures.filter(g => g.name !== name);
    gestures.push({ name, run: gesture.run, ms: gesture.ms, born: performance.now() });
    // Big movements jostle her. Talking and pose changes must not, or the tail twitches through them.
    if (gesture.soft) return;
    springs.tail[1] += rand(-0.6, 0.6);
    springs.ahoge[1] += rand(-1.6, 1.6);
  }

  function current() {
    if (overrideState && performance.now() < overrideUntil) return overrideState;
    if (overrideState) { overrideState = null; if (overrideThen) { const then = overrideThen; overrideThen = null; then(); } }
    return state;
  }

  // Little scenes she plays when nothing else is going on.
  const VIGNETTES = { hum: { ms: 5200, burst: 'notes' }, stretch: { ms: 2600, gesture: 'pop' }, yawn: { ms: 2600 }, float: { ms: 7200, burst: 'sparkles' } };
  function fidget() {
    const active = current(), S = HAGEMI.STATES[active] || {};
    nextFidget = active === 'idle' ? rand(13, 30) : rand(18, 40);
    if (S.noFidget || S.docked || active === 'sleeping' || active === 'exhausted') return;
    if (active !== 'idle') {
      play(['earFlick', 'earFlickL', 'tailSwish'][(Math.random() * 3) | 0]);
      return;
    }
    const pool = mood.quota === 'ok' && !mood.late
      ? ['lookAround', 'earFlick', 'tailSwish', 'drift', 'hop', 'lookAround', 'hum', 'float', 'stretch']
      : ['earFlick', 'stretch', 'yawn', 'yawn', 'lookAround', 'flop'];
    const pick = pool[(Math.random() * pool.length) | 0];
    const scene = VIGNETTES[pick];
    if (scene) {
      overrideState = pick;
      overrideUntil = performance.now() + scene.ms;
      if (scene.burst) fx.burst(scene.burst, HAGEMI.STAGE.cx, 400, 6);
      if (scene.gesture) play(scene.gesture);
      nextFidget = rand(20, 40);
    } else {
      play(pick);
      if (pick === 'drift') fx.burst('sparkles', HAGEMI.STAGE.cx, 400, 6);
    }
  }

  function update(dt, t, motion) {
    const activeName = current();
    const S = HAGEMI.STATES[activeName] || HAGEMI.STATES.idle;
    const now = performance.now();

    // Which painted pose.
    if (lastPoseState !== activeName) { lastPoseState = activeName; poseClock = 0; }
    const poses = Array.isArray(S.pose) ? S.pose : [S.pose];
    if (poses.length > 1) {
      poseClock += dt;
      if (poseClock >= (S.swap || 30)) { poseClock = 0; poseIndex++; }
    }
    const poseName = poses[poseIndex % poses.length];

    // Sustained motion.
    Object.assign(target, HAGEMI.REST);
    for (const key of Object.keys(target)) if (S[key] !== undefined) target[key] = S[key];
    const float = S.float ?? 0.3;
    target.shiftY = -float * 8;
    target.hairLift = S.hairLift ?? 0.08 + float * 0.4;
    target.hairWave = S.hairWave ?? 1.5 + float * 1.2;
    target.kick = S.kick ?? float * 1.2;
    target.bob = reducedMotion ? 0 : Math.sin(t * 1.5) * (1.5 + float * 8);
    if (S.bounce && !reducedMotion) target.bob -= Math.abs(Math.sin(t * S.bounceRate * Math.PI)) * S.bounce;
    target.breath = (S.breath ?? 1) * (Math.sin(t * 2) * 0.5 + 0.5) * 2.2;
    if (S.squeeze) target.squash = S.squeeze * (Math.sin(t * 3.4) * 0.5 + 0.5);
    if (S.sway) target.head += Math.sin(t * 1.3) * S.sway;
    if (S.nodRate) target.nod = Math.sin(t * S.nodRate * 6.283) * S.nodSize;
    if (S.lookSweep) target.lookX = Math.sin(t * 2) * S.lookSweep;
    if (S.wobble) { target.rot += Math.sin(t * 5.5) * S.wobble; target.head += Math.sin(t * 7) * S.wobble * 0.6; }
    if (S.shake) target.shiftX = Math.sin(t * 64) * S.shake;

    // Being low on dried fish sags whatever she is doing, more so at rest.
    const resting = activeName === 'idle';
    const sag = mood.quota === 'critical' ? 1 : mood.quota === 'low' ? 0.5 : 0;
    if (sag && activeName !== 'exhausted' && !S.docked) {
      const weight = sag * (resting ? 1 : 0.5);
      target.ahoge += 0.28 * weight;
      target.earL += 0.1 * weight;
      target.earR -= 0.1 * weight;
      target.hairLift *= 1 - 0.8 * weight;
      target.tailAmp *= 1 - 0.55 * weight;
      target.tailFreq *= 1 - 0.3 * weight;
      target.shiftY *= 1 - 0.8 * weight;
    }

    const add = { ...zero };
    gestures = gestures.filter(g => {
      const p = (now - g.born) / g.ms;
      if (p >= 1) return false;
      g.run(p, add, t);
      return true;
    });

    const rate = 1 - Math.exp(-dt * (activeName === 'dragged' ? 16 : 6));
    for (const key of Object.keys(P)) P[key] = lerp(P[key], target[key], rate);

    // Follow-through: hair and tail trail the body, the ahoge rings.
    const vx = clamp(motion.vx, -2600, 2600), vy = clamp(motion.vy, -2600, 2600);
    const hairL = stepSpring(springs.hairL, -vx * 0.017, 60, 7, dt);
    const hairR = stepSpring(springs.hairR, -vx * 0.02, 52, 6, dt);
    const ahoge = stepSpring(springs.ahoge, -vx * 0.00032 + vy * 0.0002, 120, 8, dt);
    const tail = stepSpring(springs.tail, vx * 0.00048 + vy * 0.00016, 30, 7.5, dt);
    const skirt = stepSpring(springs.skirt, -vx * 0.006, 80, 7, dt);

    const output = {};
    for (const key of Object.keys(P)) output[key] = P[key] + add[key];
    output.hairSwayL = hairL;
    output.hairSwayR = hairR;
    output.ahoge += ahoge + Math.sin(t * 2.3) * 0.016;
    output.tailSpring += tail;
    tailPhase = (tailPhase + dt * Math.max(0, output.tailFreq) * 6.283) % 6.283;
    output.tailPhase = tailPhase;
    output.skirt = skirt + Math.sin(t * 1.15) * 0.9;
    output.lean = clamp(output.lean + vx * 0.00002, -0.28, 0.28);
    output.rot += clamp(vx * 0.00004, -0.34, 0.34);
    output.opacity = clamp(1 + add.opacity, 0, 1);

    if (talking) {
      talkClock -= dt;
      if (talkClock <= 0) { play('talk'); talkClock = rand(0.34, 0.6); }
    }

    // Blinks: down fast, up slower, sometimes twice.
    nextBlink -= dt;
    if (blinkStage === 0 && nextBlink <= 0 && !S.noBlink) { blinkStage = 1; blinkClock = 0; doubleBlink = Math.random() < 0.16; nextBlink = rand(2.2, 6.2); }
    if (blinkStage === 1) {
      blinkClock += dt;
      blink = clamp(blinkClock / 0.06, 0, 1);
      if (blinkClock >= 0.1) { blinkStage = 2; blinkClock = 0; }
    } else if (blinkStage === 2) {
      blinkClock += dt;
      blink = 1 - clamp(blinkClock / 0.1, 0, 1);
      if (blinkClock >= 0.1) {
        if (doubleBlink) { doubleBlink = false; blinkStage = 1; blinkClock = 0; } else blinkStage = 0;
      }
    } else blink = 0;

    if (!reducedMotion) {
      nextFidget -= dt;
      if (nextFidget <= 0) fidget();
    }

    const showStash = (S.stash || mood.showStash || mood.quota === 'low' || mood.quota === 'critical') && !S.docked;
    fx.setStash(showStash && mood.stashLevel != null ? { level: mood.stashLevel, label: mood.stashLabel } : null);
    fx.setClones(activeName === 'exhausted' || activeName === 'sleeping' || S.docked ? 0 : mood.subagents);

    return { P: output, poseName, activeName, blink, sleeping: !!S.sleeping };
  }

  return {
    update,
    play,
    setState(name) { if (HAGEMI.STATES[name]) state = name; },
    override(name, ms, then) {
      if (HAGEMI.STATES[name]) { overrideState = name; overrideUntil = performance.now() + ms; overrideThen = then || null; }
    },
    clearOverride(name) { if (!name || overrideState === name) { overrideState = null; overrideThen = null; } },
    setMood(next) { mood = { ...mood, ...next }; },
    setReducedMotion(value) { reducedMotion = value; },
    setTalking(value) { talking = value; talkClock = 0; },
    get state() { return current(); },
    get busy() { return gestures.length > 0 || current() === 'dragged'; },
  };
};


// --- pet.js ---
// The pet's presence on screen: stage, pose loading, drag and throw, petting, bubble, menu and
// the bridge to the sidecar. It all lives in a closed shadow root so the app's UI is untouched.
HAGEMI.boot = async function boot(send, options = {}) {
  const { clamp, lerp, rand } = HAGEMI.util;
  const { STAGE, MARGIN } = HAGEMI;
  const SIZES = { xs: 130, s: 175, m: 225, l: 295, xl: 380 };
  const HOST_ID = 'hagemi-pet-host';
  const FADE_MS = 120;
  const POSE_CACHE = 10;

  document.getElementById(HOST_ID)?.remove();
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000;';
  const root = host.attachShadow({ mode: 'closed' });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(HAGEMI.css);
  root.adoptedStyleSheets = [sheet];

  const make = (tag, className, parent = root) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    parent.appendChild(element);
    return element;
  };
  const stage = make('div', 'stage');
  const backCanvas = make('canvas', 'layer', stage);
  const glCanvas = make('canvas', 'layer', stage);
  const frontCanvas = make('canvas', 'layer', stage);
  const hit = make('div', 'hit', stage);
  const bubble = make('div', 'bubble');
  const bubbleMark = make('span', 'mark', bubble);
  const bubbleText = make('span', 'text', bubble);
  const hud = make('div', 'hud');
  const menu = make('div', 'menu');
  menu.setAttribute('role', 'menu');
  const panel = make('div', 'panel');
  panel.setAttribute('role', 'dialog');

  let leaving = 0, running = true;
  const rig = HAGEMI.createRig(glCanvas, () => { if (running) { dispose(); send({ type: 'remount' }); } });
  if (!rig) { send({ type: 'error', message: 'webgl2-unavailable' }); return null; }
  const fx = HAGEMI.createFx(backCanvas, frontCanvas);
  const animator = HAGEMI.createAnimator(fx);

  let settings = { language: 'en', size: 'm', hidden: false, muted: false, animation: 'balanced', followCursor: true, quotaHoverDelayMs: 650, position: null };
  let ui = {};
  let updateState = { phase: 'idle' }, updateCard = null;
  let hudRows = [];
  let scale = 0, pixelRatio = 0, screenRatio = 0, spriteW = 0, spriteH = 0;
  let x = 0, y = 0, vx = 0, vy = 0;
  let dragging = null;
  const abort = new AbortController();
  const listen = (target, type, handler, extra = {}) => target.addEventListener(type, handler, { signal: abort.signal, ...extra });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  animator.setReducedMotion(reducedMotion.matches);
  listen(reducedMotion, 'change', () => animator.setReducedMotion(reducedMotion.matches));

  // ---- Art: requested over the sidecar bridge, one pose at a time --------------------------
  const blobs = new Map(), pendingArt = new Map(), poses = new Map(), building = new Map();
  let current = null, previous = null, fade = 1, fadeStart = 0, wantedPose = null;

  function requestArt(name) {
    if (blobs.has(name)) return Promise.resolve(blobs.get(name));
    if (pendingArt.has(name)) return pendingArt.get(name).promise;
    let resolve;
    const promise = new Promise(done => { resolve = done; });
    pendingArt.set(name, { promise, resolve });
    send({ type: 'art', name });
    return promise;
  }
  function receiveArt(name, data) {
    const entry = pendingArt.get(name);
    let blob = null;
    if (data) {
      const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
      blob = new Blob([bytes], { type: 'image/webp' });
      blobs.set(name, blob);
    }
    pendingArt.delete(name);
    entry?.resolve(blob);
  }
  const decode = blob => createImageBitmap(blob, { premultiplyAlpha: 'premultiply' });

  async function ensurePose(name) {
    if (poses.has(name)) return poses.get(name);
    if (building.has(name)) return building.get(name);
    const job = (async () => {
      const info = HAGEMI.rigData[name];
      if (!info) return null;
      const files = await Promise.all([
        requestArt(name),
        info.blink ? requestArt(`blink/${name}`) : null,
        ...['tail', 'under', 'cut'].map(layer => (info.tailRect ? requestArt(`${layer}/${name}`) : null)),
      ]);
      if (!files[0] || !running) return null;
      const layers = await Promise.all(files.map(blob => (blob ? decode(blob) : null)));
      const pose = rig.buildPose(name, ...layers, info);
      for (const layer of layers) layer?.close();
      poses.set(name, pose);
      // Keep only the poses in recent use on the GPU; the compressed art stays in memory.
      if (poses.size > POSE_CACHE) for (const [other, value] of poses) {
        if (value !== current && value !== previous && other !== wantedPose) { rig.freePose(value); poses.delete(other); break; }
      }
      return pose;
    })().finally(() => building.delete(name));
    building.set(name, job);
    return job;
  }
  async function preloadClones() {
    const art = await requestArt('idle');
    if (!art || !running) return;
    fx.setCloneImage(await createImageBitmap(art, { resizeWidth: 222, resizeHeight: 256, resizeQuality: 'high' }));
  }
  function usePose(name) {
    if (wantedPose === name || !name) return;
    wantedPose = name;
    ensurePose(name).then(pose => {
      if (!pose || wantedPose !== name || current === pose) return;
      previous = current;
      current = pose;
      fade = previous ? 0 : 1;
      fadeStart = performance.now();
      if (previous) animator.play('pop');
    });
  }

  function applySize() {
    const height = SIZES[settings.size] || SIZES.m;
    scale = height / STAGE.h;
    screenRatio = window.devicePixelRatio || 1;
    pixelRatio = Math.min(2, screenRatio);
    spriteW = 500 * scale;
    spriteH = height;
    // The canvases are sized in whole screen pixels and shown at exactly that size: a canvas
    // stretched even a fraction of a pixel is resampled by the browser and goes soft.
    const pixelW = Math.ceil((STAGE.w + MARGIN * 2) * scale * pixelRatio), pixelH = Math.ceil((STAGE.h + MARGIN * 2) * scale * pixelRatio);
    stage.style.width = `${pixelW / pixelRatio}px`;
    stage.style.height = `${pixelH / pixelRatio}px`;
    hit.style.left = `${MARGIN * scale}px`;
    hit.style.top = `${MARGIN * scale}px`;
    hit.style.width = `${STAGE.w * scale}px`;
    hit.style.height = `${spriteH}px`;
    rig.resize(pixelW, pixelH);
    fx.resize(pixelW, pixelH);
    keepInBounds();
  }

  const viewW = () => window.innerWidth, viewH = () => window.innerHeight;
  function keepInBounds() {
    if (docked) { x = docked === 'left' ? 0 : viewW(); y = clamp(y, spriteH * 0.3, Math.max(spriteH * 0.3, viewH() - spriteH * 0.3)); return; }
    const marginX = spriteW * 0.22, marginY = spriteH * 0.2;
    x = clamp(x, marginX, Math.max(marginX, viewW() - marginX));
    y = clamp(y, marginY, Math.max(marginY, viewH() - marginY));
  }

  // Her spot is kept as a fraction of the window: a hidden window measures zero when she
  // arrives, and a resize should carry her along rather than strand her.
  let anchor = null, docked = null;
  function placeInitial() {
    const p = settings.position;
    anchor = p && Number.isFinite(p.x) && Number.isFinite(p.y) ? { x: p.x, y: p.y } : null;
    docked = p && (p.dock === 'left' || p.dock === 'right') ? p.dock : null;
    settle();
  }
  function settle() {
    if (viewW() < 8 || viewH() < 8) return;
    if (!anchor) anchor = { x: 1 - (spriteW * 0.7) / viewW(), y: 1 - (spriteH * 0.62) / viewH() };
    x = anchor.x * viewW();
    y = anchor.y * viewH();
    keepInBounds();
  }

  // ---- Bubble ---------------------------------------------------------------------------
  let lastKeyAt = -1e9, lastPointerAt = performance.now();
  let speech = null, speechQueue = [];
  function placeBubble() {
    const width = bubble.offsetWidth, height = bubble.offsetHeight;
    const headX = docked === 'left' ? x + spriteW * 0.26 : docked === 'right' ? x - spriteW * 0.26 : x, top = y - spriteH * 0.52;
    let left = clamp(headX - width / 2, 8, viewW() - width - 8), topPx = top - height - 4, side = 'above';
    if (topPx < 6) {
      const roomRight = viewW() - (x + spriteW * 0.5);
      if (roomRight > width + 12) { left = x + spriteW * 0.46; side = 'right'; } else { left = Math.max(8, x - spriteW * 0.46 - width); side = 'left'; }
      topPx = clamp(y - spriteH * 0.38, 6, viewH() - height - 6);
    }
    bubble.style.transform = `translate3d(${left}px, ${topPx}px, 0)`;
    bubble.dataset.side = side;
    bubble.style.setProperty('--tail-x', `${clamp(headX - left, 18, width - 18)}px`);
  }
  function startSpeech(item) {
    const cjk = /[㐀-鿿぀-ヿ]/.test(item.text);
    speech = { ...item, chars: Array.from(item.text), shown: 0, clock: 0, step: cjk ? 0.042 : 0.019, finished: 0, hold: item.ms || clamp(1900 + item.text.length * (cjk ? 110 : 48), 2900, 9500) };
    bubbleText.textContent = '';
    bubbleMark.textContent = item.ai ? '✦' : '';
    bubble.classList.add('show');
    placeBubble();
    const mood = HAGEMI.MOODS[item.mood];
    if (mood && !sulking && !dragging && !docked) animator.override(mood, speech.hold + 600);
    animator.setTalking(true);
  }
  function stepSpeech(dt, now) {
    if (!speech) {
      // Keep quiet while someone is typing, then speak.
      if (speechQueue.length && (now - lastKeyAt > 1400 || now - speechQueue[0].queuedAt > 12000)) startSpeech(speechQueue.shift());
      return;
    }
    if (speech.shown < speech.chars.length) {
      speech.clock += dt;
      while (speech.clock >= speech.step && speech.shown < speech.chars.length) {
        speech.clock -= speech.step;
        speech.shown++;
      }
      bubbleText.textContent = speech.chars.slice(0, speech.shown).join('');
      placeBubble();
      if (speech.shown >= speech.chars.length) { speech.finished = now; animator.setTalking(false); }
    } else if (!bubble.matches(':hover') && now - speech.finished > speech.hold) {
      closeBubble();
    }
  }
  function closeBubble() {
    speech = null;
    animator.setTalking(false);
    bubble.classList.remove('show');
  }
  listen(bubble, 'click', closeBubble);

  // ---- HUD and menu ---------------------------------------------------------------------
  function renderHud() {
    hud.replaceChildren();
    for (const row of hudRows) {
      const line = make('div', 'row', hud);
      make('span', 'label', line).textContent = row.label;
      if (row.level != null) {
        const meter = make('span', 'meter', line);
        const fill = make('span', 'fill', meter);
        fill.style.width = `${Math.round(row.level * 100)}%`;
        fill.dataset.tone = row.level < 0.1 ? 'bad' : row.level < 0.25 ? 'warn' : 'ok';
      }
      make('span', 'value', line).textContent = row.value;
    }
  }
  function placeHud() {
    const width = hud.offsetWidth, height = hud.offsetHeight;
    const left = clamp(x - width / 2, 8, viewW() - width - 8);
    const below = y + spriteH * 0.52 + 6;
    const top = below + height < viewH() ? below : clamp(y - spriteH * 0.52 - height - 6, 6, viewH() - height - 6);
    hud.style.transform = `translate3d(${left}px, ${top}px, 0)`;
  }
  let hoverTimer = 0;
  function showHud() { if (hudRows.length && !dragging && !menu.classList.contains('show') && !panel.classList.contains('show')) { renderHud(); hud.classList.add('show'); placeHud(); animator.setMood({ showStash: true }); } }
  function hideHud() { hud.classList.remove('show'); animator.setMood({ showStash: false }); }

  function openMenu(px, py) {
    // The status panel would open behind the menu once the hover delay ran out.
    clearTimeout(hoverTimer);
    hideHud();
    menu.replaceChildren();
    const item = (label, action, checked) => {
      const button = make('button', 'item', menu);
      button.type = 'button';
      button.setAttribute('role', 'menuitem');
      button.textContent = (checked ? '✓ ' : '') + label;
      button.addEventListener('click', () => { closeMenu(); action(); });
    };
    const divider = () => make('div', 'divider', menu);
    item(ui.talk || 'Say something', () => send({ type: 'talk' }));
    item(ui.pat || 'Pat her head', () => petted());
    divider();
    item(ui.language_en || 'English', () => patch({ language: 'en' }), settings.language === 'en');
    item(ui.language_zhs || '简体中文', () => patch({ language: 'zhs' }), settings.language === 'zhs');
    item(ui.language_auto || 'Follow app language', () => patch({ language: 'auto' }), settings.language === 'auto');
    divider();
    for (const [key, label] of [['s', ui.size_s || 'Small'], ['m', ui.size_m || 'Medium'], ['l', ui.size_l || 'Large']]) item(label, () => patch({ size: key }), settings.size === key);
    divider();
    item(ui.mute || 'Mute comments', () => patch({ muted: !settings.muted }), settings.muted);
    item(ui.ai || 'AI comments', () => patch({ ai: { enabled: !settings.ai?.enabled } }), settings.ai?.enabled);
    item(ui.settings || 'Settings…', () => openPanel());
    item((updateState.phase === 'available' ? ui.update_available_menu : ui.update_menu) || '🐾 Check for updates…', () => { openPanel(); if (updateState.phase === 'idle') send({ type: 'update_check' }); });
    item(ui.hide || 'Hide for 1 hour', () => patch({ hiddenUntil: Date.now() + 3600000 }));
    menu.classList.add('show');
    const width = menu.offsetWidth, height = menu.offsetHeight;
    menu.style.transform = `translate3d(${clamp(px, 6, viewW() - width - 6)}px, ${clamp(py, 6, viewH() - height - 6)}px, 0)`;
  }
  function closeMenu() { menu.classList.remove('show'); }
  // A closed shadow root hides its insides from the window, so clicks are told apart in two places:
  // the window only sees clicks elsewhere in the app, and the root sees which of her parts was hit.
  listen(window, 'pointerdown', event => { if (!event.composedPath().includes(host)) { closeMenu(); closePanel(); } }, { capture: true });
  listen(root, 'pointerdown', event => {
    const path = event.composedPath();
    if (!path.includes(menu)) closeMenu();
    if (!path.includes(panel) && !path.includes(menu)) closePanel();
  }, { capture: true });

  // Settings live on the pet: the app offers plugins no way to open a pane on demand.
  let modelChoices = [], usage = null;
  function renderUpdate() {
    if (!updateCard) return;
    updateCard.replaceChildren();
    const title = make('div', 'update-title', updateCard);
    make('span', 'update-paw', title).textContent = '🐾';
    make('b', '', title).textContent = ui.update_title;
    const version = [updateState.currentVersion && `v${updateState.currentVersion}`, updateState.currentSha?.slice(0, 7)].filter(Boolean).join(' · ');
    if (version) make('span', 'update-version', title).textContent = version;
    const status = make('div', 'panel-note update-status', updateCard);
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.textContent = ui[`update_status_${updateState.phase}`] || ui.update_status_idle;
    if (['available', 'manual'].includes(updateState.phase) && updateState.latestSha) status.textContent += ` (${updateState.latestSha.slice(0, 7)})`;
    if (updateState.reason) make('div', 'panel-note update-reason', updateCard).textContent = ui[`update_reason_${updateState.reason}`] || '';
    const button = make('button', 'update-button', updateCard);
    button.type = 'button';
    const install = updateState.phase === 'available' && updateState.canInstall;
    button.textContent = install ? ui.update_install : updateState.phase === 'checking' ? ui.update_checking : updateState.phase === 'installing' ? ui.update_installing : updateState.phase === 'installed' ? ui.update_installed : ui.update_check;
    button.disabled = ['checking', 'installing', 'installed'].includes(updateState.phase);
    button.addEventListener('click', () => send({ type: install ? 'update_install' : 'update_check' }));
  }
  function openPanel() {
    panel.replaceChildren();
    const s = settings, ai = settings.ai || {};
    const head = make('div', 'panel-head', panel);
    make('b', '', head).textContent = ui.settings_title || 'Hagemi settings';
    const close = make('button', 'panel-close', head);
    close.type = 'button';
    close.setAttribute('aria-label', ui.close || 'Close');
    close.textContent = '×';
    close.addEventListener('click', closePanel);
    updateCard = make('div', 'update-card', panel);
    renderUpdate();
    const section = title => { make('div', 'panel-section', panel).textContent = title; };
    const field = (label, control) => {
      const row = make('label', 'field', panel);
      make('span', '', row).textContent = label;
      row.appendChild(control);
    };
    const select = (value, options, onChange) => {
      const control = document.createElement('select');
      for (const [key, text] of options) {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = text;
        control.appendChild(option);
      }
      control.value = value;
      control.addEventListener('change', () => onChange(control.value));
      return control;
    };
    const check = (value, onChange) => {
      const control = document.createElement('input');
      control.type = 'checkbox';
      control.checked = !!value;
      control.addEventListener('change', () => onChange(control.checked));
      return control;
    };
    const number = (value, min, max, onChange) => {
      const control = document.createElement('input');
      control.type = 'number';
      control.min = min;
      control.max = max;
      control.value = value;
      control.addEventListener('change', () => onChange(Number(control.value)));
      return control;
    };
    section(ui.section_pet || 'Pet');
    field(ui.language || 'Language', select(s.language, [['auto', ui.language_auto], ['en', ui.language_en], ['zhs', ui.language_zhs]], value => patch({ language: value })));
    field(ui.size || 'Size', select(s.size, [['xs', ui.size_xs], ['s', ui.size_s], ['m', ui.size_m], ['l', ui.size_l], ['xl', ui.size_xl]], value => patch({ size: value })));
    field(ui.animation || 'Animation', select(s.animation, [['smooth', ui.animation_smooth], ['balanced', ui.animation_balanced], ['saver', ui.animation_saver]], value => patch({ animation: value })));
    field(ui.chattiness || 'Chattiness', select(s.chattiness, [['quiet', ui.chattiness_quiet], ['normal', ui.chattiness_normal], ['chatty', ui.chattiness_chatty]], value => patch({ chattiness: value })));
    field(ui.followCursor || 'Watch the cursor', check(s.followCursor, value => patch({ followCursor: value })));
    field(ui.autoCheckUpdates, check(s.autoCheckUpdates, value => patch({ autoCheckUpdates: value })));
    field(ui.quotaHoverDelayMs || 'Quota hover delay (ms, 0 = instant)', number(s.quotaHoverDelayMs, 0, 10000, value => patch({ quotaHoverDelayMs: value })));
    field(ui.mute || 'Mute comments', check(s.muted, value => patch({ muted: value })));
    section(ui.section_ai || 'AI comments');
    field(ui.ai_enabled || 'Use AI', check(ai.enabled, value => patch({ ai: { enabled: value } })));
    const choices = [...new Set([ai.model, ...modelChoices])].filter(Boolean).map(label => [label, label]);
    field(ui.ai_model || 'Model', select(ai.model, choices, value => patch({ ai: { model: value } })));
    field(ui.ai_contextLevel || 'What she can see', select(ai.contextLevel, [['minimal', ui.context_minimal], ['titles', ui.context_titles], ['snippets', ui.context_snippets]], value => patch({ ai: { contextLevel: value } })));
    field(ui.ai_minIntervalMin || 'Minutes between', number(ai.minIntervalMin, 1, 1440, value => patch({ ai: { minIntervalMin: value } })));
    field(ui.ai_maxPerHour || 'Max per hour', number(ai.maxPerHour, 0, 60, value => patch({ ai: { maxPerHour: value } })));
    field(ui.ai_maxPerDay || 'Max per day', number(ai.maxPerDay, 0, 500, value => patch({ ai: { maxPerDay: value } })));
    field(ui.ai_dailyTokenBudget || 'Daily token budget', number(ai.dailyTokenBudget, 0, 500000, value => patch({ ai: { dailyTokenBudget: value } })));
    field(ui.ai_pauseBelowQuota || 'Stop below quota %', number(Math.round((ai.pauseBelowQuota ?? 0.1) * 100), 0, 100, value => patch({ ai: { pauseBelowQuota: value / 100 } })));
    field(ui.ai_onlyWhenFocused || 'Only when focused', check(ai.onlyWhenFocused, value => patch({ ai: { onlyWhenFocused: value } })));
    const persona = document.createElement('textarea');
    persona.rows = 2;
    persona.maxLength = 600;
    persona.value = ai.personaExtra || '';
    persona.addEventListener('change', () => patch({ ai: { personaExtra: persona.value } }));
    field(ui.ai_personaExtra || 'Extra persona notes', persona);
    if (usage) {
      section(ui.section_usage || 'Usage today');
      make('div', 'panel-note', panel).textContent = (ui.usage || '{calls} AI comments, about {tokens} tokens').replace('{calls}', usage.calls).replace('{tokens}', usage.tokens);
    }
    section(ui.section_licenses || 'Credits and licenses');
    for (const key of ['license_code', 'license_art', 'license_inspired', 'license_fan']) make('div', 'panel-note', panel).textContent = ui[key] || '';
    const links = make('div', 'panel-note', panel);
    for (const [key, href] of [['license_link_crosspet', 'https://github.com/lokicorvus/crosspet'], ['license_link_art', 'https://creativecommons.org/licenses/by-nc-sa/4.0/']]) {
      const link = make('a', 'panel-link', links);
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = ui[key] || href;
    }
    panel.classList.add('show');
    const width = panel.offsetWidth, height = panel.offsetHeight;
    const left = x + spriteW * 0.5 + width + 10 < viewW() ? x + spriteW * 0.5 : Math.max(8, x - spriteW * 0.5 - width);
    panel.style.transform = `translate3d(${clamp(left, 8, viewW() - width - 8)}px, ${clamp(y - height / 2, 8, Math.max(8, viewH() - height - 8))}px, 0)`;
    send({ type: 'panelOpened' });
  }
  function closePanel() { panel.classList.remove('show'); }
  // Typing in the form must not reach the app's keyboard shortcuts or composer.
  for (const type of ['keydown', 'keyup', 'keypress']) listen(panel, type, event => { event.stopPropagation(); if (event.key === 'Escape') closePanel(); });

  function patch(change) {
    settings = { ...settings, ...change, ai: { ...settings.ai, ...change.ai } };
    applyVisibility();
    applySize();
    send({ type: 'settings', patch: change });
  }
  function applyVisibility() {
    const hidden = settings.hidden || (settings.hiddenUntil && Date.now() < settings.hiddenUntil);
    stage.style.display = hidden ? 'none' : 'block';
    if (hidden) { closeBubble(); hideHud(); }
  }

  // ---- Touch: pokes, pats, shakes, a short temper -----------------------------------------
  let annoyance = 0, rub = 0, lastRub = { x: 0, y: 0, at: 0 }, pettedUntil = 0, sulking = false;
  const inHead = py => py < y - spriteH * 0.06;
  function petted() {
    const now = performance.now();
    if (sulking) {
      sulking = false;
      annoyance = 0;
      animator.clearOverride('sulk');
      animator.override('coaxed', 1700, () => animator.override('forgiven', 2200));
      send({ type: 'touch', kind: 'coax' });
      return;
    }
    if (now > pettedUntil) send({ type: 'touch', kind: 'pet' });
    pettedUntil = now + 2400;
    animator.override('petted', 2400);
    if (Math.random() < 0.5) fx.burst('hearts', STAGE.cx, 400, 3);
    annoyance = Math.max(0, annoyance - 1.5);
  }
  function poked(head) {
    if (head) { petted(); return; }
    if (sulking) { animator.play('recoil'); return; }
    annoyance += 1;
    if (annoyance >= 7) {
      sulking = true;
      animator.override('sulk', 14000, () => { sulking = false; annoyance = 0; });
      send({ type: 'touch', kind: 'sulk' });
    } else if (annoyance >= 5.5) {
      animator.override('redhot', 2400);
      fx.burst('steam', STAGE.cx, 400);
      send({ type: 'touch', kind: 'redhot' });
    } else if (annoyance >= 4) {
      animator.override('puffed', 2600);
      animator.play('squish');
      send({ type: 'touch', kind: 'puffed' });
    } else if (annoyance >= 2.5) {
      animator.override('annoyed', 2200);
      animator.play('shake');
      send({ type: 'touch', kind: 'annoyed' });
    } else {
      animator.override('surprised', 1100);
      animator.play('gasp');
      send({ type: 'touch', kind: 'poke' });
    }
  }

  // Click-through: the hit box only catches the pointer over painted pixels.
  function updateHitTest(event) {
    if (dragging) return;
    const originX = x - (STAGE.w / 2) * scale, originY = y - (STAGE.h / 2) * scale;
    const artX = (event.clientX - originX) / scale, artY = (event.clientY - originY) / scale;
    const over = rig.opaqueAt(current, artX, artY);
    const value = over ? 'auto' : 'none';
    if (hit.style.pointerEvents !== value) hit.style.pointerEvents = value;
  }

  let lastClickAt = 0, shakeFlips = 0, shakeSign = 0, shakeClock = 0;
  listen(hit, 'pointerdown', event => {
    if (event.button !== 0) return;
    event.preventDefault();
    hit.setPointerCapture(event.pointerId);
    clearTimeout(hoverTimer);
    dragging = { id: event.pointerId, startX: event.clientX, startY: event.clientY, offsetX: event.clientX - x, offsetY: event.clientY - y, moved: false, at: performance.now(), px: event.clientX, py: event.clientY };
    closeBubble();
    hideHud();
  });
  listen(hit, 'pointermove', event => {
    if (!dragging || event.pointerId !== dragging.id) return;
    if (!dragging.moved && Math.hypot(event.clientX - dragging.startX, event.clientY - dragging.startY) > 4) {
      dragging.moved = true;
      if (docked) {
        // Pulled out of the wall: she pops back to full size under the cursor.
        dragging.offsetX = 0;
        dragging.offsetY = 0;
        docked = null;
      }
      animator.override('dragged', 1e9);
      send({ type: 'touch', kind: 'grab' });
    }
    dragging.px = event.clientX;
    dragging.py = event.clientY;
  });
  const endDrag = event => {
    if (!dragging || (event.pointerId !== undefined && event.pointerId !== dragging.id)) return;
    const now = performance.now(), wasDrag = dragging.moved, heldAt = dragging.at, startY = dragging.startY;
    dragging = null;
    if (wasDrag) {
      animator.clearOverride('dragged');
      if (shakeFlips >= 4) {
        animator.override('dizzy', 3200);
        send({ type: 'touch', kind: 'shaken' });
      } else if (x < spriteW * 0.2 || x > viewW() - spriteW * 0.2) {
        docked = x < spriteW * 0.2 ? 'left' : 'right';
        vx = vy = 0;
        keepInBounds();
        savePosition();
      } else if (Math.hypot(vx, vy) > 1100) {
        animator.override('surprised', 700);
      }
      shakeFlips = 0;
    } else if (now - heldAt < 400) {
      const isDouble = now - lastClickAt < 320;
      lastClickAt = now;
      if (isDouble) {
        animator.override('gift', 1200);
        send({ type: 'talk' });
      } else {
        poked(inHead(startY));
      }
    }
  };
  listen(hit, 'pointerup', endDrag);
  listen(hit, 'pointercancel', endDrag);
  listen(hit, 'contextmenu', event => { event.preventDefault(); openMenu(event.clientX, event.clientY); });
  listen(hit, 'pointerenter', () => {
    clearTimeout(hoverTimer);
    if (settings.quotaHoverDelayMs === 0) showHud();
    else hoverTimer = setTimeout(showHud, settings.quotaHoverDelayMs);
  });
  listen(hit, 'pointerleave', () => { clearTimeout(hoverTimer); hideHud(); });
  listen(hit, 'pointermove', event => {
    // A slow back-and-forth over her head is a pat.
    if (dragging || !inHead(event.clientY)) return;
    const now = performance.now();
    if (now - lastRub.at > 420) { rub = 0; lastRub = { x: event.clientX, y: event.clientY, at: now }; }
    rub += Math.hypot(event.clientX - lastRub.x, event.clientY - lastRub.y);
    lastRub = { x: event.clientX, y: event.clientY, at: now };
    if (rub > 260) { rub = 120; petted(); }
  });

  let pointerX = 0, pointerY = 0;
  listen(window, 'pointermove', event => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    lastPointerAt = performance.now();
    updateHitTest(event);
  }, { passive: true, capture: true });
  // Only the time of the keystroke is ever used; the key itself is never read.
  listen(window, 'keydown', () => { lastKeyAt = performance.now(); }, { passive: true, capture: true });
  listen(window, 'resize', () => { applySize(); settle(); }, { passive: true });

  // Tell the sidecar when nobody is looking, so she does not spend tokens on an empty room.
  const presence = () => send({ type: 'presence', visible: !document.hidden, focused: document.hasFocus(), idleMs: Math.round(performance.now() - Math.max(lastPointerAt, lastKeyAt)), language: navigator.language });
  listen(document, 'visibilitychange', presence);
  listen(window, 'focus', presence);
  listen(window, 'blur', presence);
  const presenceTimer = setInterval(presence, 15000);

  // ---- Frame loop -----------------------------------------------------------------------
  let lastFrame = performance.now(), t = rand(0, 100), raf = 0;
  let saveTimer = 0, savedAt = { x: -1, y: -1 }, lastMessageAt = performance.now();

  function savePosition() {
    savedAt = { x, y };
    anchor = { x: x / viewW(), y: y / viewH() };
    settings.position = docked ? { ...anchor, dock: docked } : anchor;
    send({ type: 'settings', patch: { position: settings.position } });
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!host.isConnected) { dispose(); return; }
    if (document.hidden || stage.style.display === 'none') { lastFrame = now; return; }
    const lively = animator.busy || dragging || Math.hypot(vx, vy) > 3 || speech || fade < 1;
    const fpsCap = settings.animation === 'saver' ? 20 : settings.animation === 'smooth' || lively ? 60 : 30;
    if (now - lastFrame < 1000 / fpsCap - 2) return;
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    t += dt;
    if (!anchor) settle();

    if (dragging && dragging.moved) {
      const goalX = dragging.px - dragging.offsetX, goalY = dragging.py - dragging.offsetY;
      const nextX = lerp(x, goalX, 1 - Math.exp(-dt * 24)), nextY = lerp(y, goalY, 1 - Math.exp(-dt * 24));
      vx = (nextX - x) / Math.max(dt, 0.001);
      vy = (nextY - y) / Math.max(dt, 0.001);
      x = nextX;
      y = nextY;
      shakeClock += dt;
      const sign = Math.sign(vx);
      if (Math.abs(vx) > 700 && sign && sign !== shakeSign) { shakeSign = sign; shakeFlips++; shakeClock = 0; }
      if (shakeClock > 0.6) shakeFlips = 0;
    } else if (!dragging && !docked) {
      // Thrown: no gravity here, just drag and soft walls.
      x += vx * dt;
      y += vy * dt;
      const friction = Math.exp(-dt * 2.6);
      vx *= friction;
      vy *= friction;
      const minX = spriteW * 0.22, maxX = viewW() - spriteW * 0.22, minY = spriteH * 0.2, maxY = viewH() - spriteH * 0.2;
      let bumped = 0;
      if (x < minX) { bumped = Math.abs(vx); x = minX; vx = Math.abs(vx) * 0.55; }
      if (x > maxX) { bumped = Math.abs(vx); x = maxX; vx = -Math.abs(vx) * 0.55; }
      if (y < minY) { bumped = Math.max(bumped, Math.abs(vy)); y = minY; vy = Math.abs(vy) * 0.55; }
      if (y > maxY) { bumped = Math.max(bumped, Math.abs(vy)); y = maxY; vy = -Math.abs(vy) * 0.55; }
      if (bumped > 420) {
        animator.play('squish');
        if (animator.state !== 'dizzy') animator.override('oops', 800);
        fx.burst('dust', STAGE.cx, 400, 6);
      }
      if (Math.abs(vx) < 2) vx = 0;
      if (Math.abs(vy) < 2) vy = 0;
    }
    // A window dragged to a screen with another scale need not resize, so the scale is checked here.
    const ratio = window.devicePixelRatio || 1, snap = value => Math.round(value * ratio) / ratio;
    if (ratio !== screenRatio) applySize();
    // Placed on whole screen pixels for the same reason as the canvas size; the steps are too small to see.
    stage.style.transform = `translate3d(${snap(x - (STAGE.w / 2 + MARGIN) * scale)}px, ${snap(y - (STAGE.h / 2 + MARGIN) * scale)}px, 0)`;

    // Persist where she was left, once she has settled.
    if (!dragging && !vx && !vy && (Math.abs(x - savedAt.x) > 1 || Math.abs(y - savedAt.y) > 1)) {
      saveTimer += dt;
      if (saveTimer > 0.6) { saveTimer = 0; savePosition(); }
    }

    // Docked at a window edge she watches from the wall, peeking out as the cursor nears.
    if (docked && !dragging) {
      // Only over the part of her that shows: about 290 art pixels out from the wall, 360 once she
      // leans out, so the cursor has to leave what it can see before she hides again.
      const peeking = animator.state === `dock${docked === 'left' ? 'Left' : 'Right'}Peek`;
      const reach = (peeking ? 380 : 310) * scale;
      const near = Math.abs(pointerX - x) < reach && Math.abs(pointerY - y) < spriteH * 0.5 && now - lastPointerAt < 2000;
      const dockState = `dock${docked === 'left' ? 'Left' : 'Right'}${near ? 'Peek' : ''}`;
      animator.override(dockState, 1200);
    }

    const frameData = animator.update(dt, t, { vx, vy });
    const { P } = frameData;
    usePose(frameData.poseName);

    // She watches the cursor when it is active, the keyboard while you type.
    if (settings.followCursor) {
      const fresh = now - lastPointerAt < 3500;
      if (fresh && !['sleeping', 'sulk', 'exhausted'].includes(frameData.activeName)) {
        const dx = (pointerX - x) / 420, dy = (pointerY - (y - spriteH * 0.2)) / 340;
        const weight = frameData.activeName === 'idle' ? 1 : 0.35;
        P.lookX = lerp(P.lookX, clamp(dx, -1, 1), weight);
        P.lookY = lerp(P.lookY, clamp(dy, -1, 1), weight);
        P.head += clamp(dx, -1, 1) * 0.04 * weight;
      }
    }
    if (now - lastKeyAt < 1600 && frameData.activeName === 'idle') P.lookY = lerp(P.lookY, 0.85, 0.75);

    // Wall-clock, not frame count: a slow frame must not stretch the overlap into a ghost.
    if (fade < 1) {
      fade = Math.min(1, (now - fadeStart) / FADE_MS);
      if (fade >= 1) previous = null;
    }
    rig.draw(current, previous, fade, P, t, frameData.blink, pixelRatio, scale);
    fx.draw(dt, t, scale * pixelRatio, MARGIN * scale * pixelRatio, { shiftX: P.shiftX, shiftY: P.shiftY, bob: P.bob, sleeping: frameData.sleeping });

    stepSpeech(dt, now);
    if (speech) placeBubble();
    if (hud.classList.contains('show')) placeHud();

    // Sidecar gone: say goodbye instead of haunting the window.
    if (!options.standalone && now - lastMessageAt > 90000 && !leaving) leave();
    if (leaving && now > leaving) dispose();
  }

  function leave() {
    if (leaving) return;
    leaving = performance.now() + 1250;
    closeBubble();
    hideHud();
    animator.override('bye', 1400);
    animator.play('leave');
  }

  function dispose() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(raf);
    clearInterval(presenceTimer);
    clearTimeout(hoverTimer);
    abort.abort();
    rig.destroy();
    fx.clear();
    host.remove();
  }

  function receive(message) {
    lastMessageAt = performance.now();
    switch (message.t) {
      case 'hello':
        settings = { ...settings, ...message.settings };
        ui = message.ui || ui;
        applySize();
        placeInitial();
        applyVisibility();
        break;
      case 'settings':
        settings = { ...settings, ...message.settings };
        ui = message.ui || ui;
        if (panel.classList.contains('show')) { const scroll = panel.scrollTop; openPanel(); panel.scrollTop = scroll; }
        applySize();
        applyVisibility();
        break;
      case 'art':
        receiveArt(message.name, message.data);
        break;
      case 'update':
        updateState = message.update || updateState;
        renderUpdate();
        break;
      case 'facts':
        if (!sulking) animator.setState(message.state);
        animator.setMood({ quota: message.quota || 'ok', late: !!message.late, stashLevel: message.stashLevel ?? null, stashLabel: message.stashLabel || '', subagents: message.subagents || 0 });
        hudRows = message.hud || [];
        if (hud.classList.contains('show')) { renderHud(); placeHud(); }
        break;
      case 'react':
        if (message.state && !sulking && !dragging && !docked) animator.override(message.state, message.ms || 2600);
        if (message.gesture) for (const name of [].concat(message.gesture)) animator.play(name);
        if (message.burst) for (const name of [].concat(message.burst)) fx.burst(name, STAGE.cx, 400);
        break;
      case 'say':
        if (settings.muted && !message.force) break;
        speechQueue.push({ text: message.text, mood: message.mood, ai: message.ai, ms: message.ms, queuedAt: performance.now() });
        if (speechQueue.length > 2) speechQueue.shift();
        break;
      case 'models':
        modelChoices = message.models || modelChoices;
        usage = message.usage || usage;
        break;
      case 'heartbeat':
        applyVisibility();
        break;
      case 'bye':
        leave();
        break;
      default:
        break;
    }
  }

  document.documentElement.appendChild(host);
  hit.style.pointerEvents = 'none';
  applySize();
  placeInitial();
  usePose('idle');
  preloadClones();
  raf = requestAnimationFrame(frame);
  presence();
  send({ type: 'ready' });
  return { receive, dispose, animator, get position() { return { x, y }; } };
};

  window.HAGEMI = HAGEMI;
})();
