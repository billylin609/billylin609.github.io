---
title: "Assignment 5"
category: "Solutions"
group: "SYDE 572"
author: "Yuchen Lin"
date: 2026-12-04
summary: "Assignment 5 homework submission page"
---

## Part I

Investigate passable argument for `value_iteration-Update_viz_example.py`.

```md
usage: value_iteration_update_viz_example.py [-h] [-w [WIDTH]] [-H [HEIGHT]] [-s [SLIP]] [-g [GAMMA]] [-il [I_LOC]]
                                             [-gl [G_LOC]] [-ll [L_LOC]] [-W [WALLS]] [-d [DELTA]] [-m [MAX_ITER]] [--skip]

Run a demo that shows a visualization of valueiteration on a GridWorld MDP. Notes: 1.Goal states should appear as green
circles, lava states should be red circles and the agent start location should appear with a blue triangle. If these are not
shown, you have probably passed in a value that is outside the grid 2.This program is intended to provide a visualization of
Value Iteration after every iteration of the algorithm. Once you pass in the correct arguments, a PyGame screen should pop-up.
Press the esc key to view the next iteration and the q key to quit 3. The program prints the total time taken for VI to run in
seconds and the number of iterations (as the history) to the console.

options:
  -h, --help            show this help message and exit
  -w, --width [WIDTH]   an integer representing the number of cells for the GridWorld width
  -H, --height [HEIGHT]
                        an integer representing the number of cells for the GridWorld height
  -s, --slip [SLIP]     a float representing the probability that the agent will "slip" and not take the intended action but
                        take a random action at uniform instead
  -g, --gamma [GAMMA]   a float representing the decay factor for Value Iteration
  -il, --i_loc [I_LOC]  a tuple of integers representing the starting cell location of the agent, with one-indexing. For
                        example, do -il '(1,1)' , be sure to include apostrophes (unless you use Windows) or argparse will
                        fail!
  -gl, --g_loc [G_LOC]  a list of tuples of of integer-valued coordinates where the agent will receive a large reward and enter
                        a terminal state. Each coordinate is a location on the grid with one-indexing. For example, do -gl
                        '[(3,3)]' , be sure to include apostrophes (unless you use Windows) or argparse will fail!
  -ll, --l_loc [L_LOC]  a list of tuples of of integer-valued coordinates where the agent will receive a large negative reward
                        and enter a terminal state. Each coordinate is a location on the grid with one-indexing. For example,
                        do -ll '[(3,2)]' , be sure to include apostrophes (unless you use Windows) or argparse will fail!
  -W, --Walls [WALLS]   a list of tuples of of integer-valued coordinates where there are 'walls' that the agent can't
                        transition into. Each coordinate is a location on the grid with one-indexing. For example, do -W
                        '[(3,2)]' , be sure to include apostrophes (unless you use Windows) or argparse will fail!
  -d, --delta [DELTA]   After an iteration if VI, if no change more than delta has occurred, terminates.
  -m, --max-iter [MAX_ITER]
                        Maximum number of iterations VI runs for
  --skip                Skip to last frame or not
```

The required game setup for the game is:

```md
instantiate a 4 x 4 gridworld with 1 wall and 1 lava location. Place the goal in
the top right corner and the lava in the cell right below the goal. Have the
agent start in the bottom left cell and place the wall in the cell above the
start location.
```

The following args are used to generate the world:

| Flag | Meaning | Value used |
| --- | --- | --- |
| `-w` | Grid width| `4` |
| `-H` | Grid height| `4` |
| `-il` | Agent starting cell | `'(1,1)'` |
| `-gl` | Goal cell(s): reward +1| `'[(4,4)]'` |
| `-ll` | Lava cell(s): reward -1| `'[(4,3)]'` |
| `-W` | Wall cell(s): agent cannot enter | `'[(1,2)]'` |


```bash
uv run examples/value_iteration_update_viz_example.py -w 4 -H 4 -il '(1,1)' -gl '[(4,4)]' -ll '[(4,3)]' -W '[(1,2)]'
```


a). Gridworld Setup

![4 x 4 gridworld setup](figs/grid-setup.png)

b). Discount Factor

| $\gamma$ | Number of iterations | Policy |
| --- | --- | --- |
| 0.9 | 7 | ![Policy with gamma 0.9](figs/gamma_0_9.png) |
| 0.7 | 6 | ![Policy with gamma 0.7](figs/gamma_0_7.png) |
| 0.1 | 4 | ![Policy with gamma 0.1](figs/gamma_0_1.png) |
| 0.001 | 3 | ![Policy with gamma 0.001](figs/gamma_0_001.png) |

i). 

When gamma is 0.9 and 0.7, the shortest path to the goal is found. When gamma is 0.1 and 0.001, the shortest path is not found and most cells around the starting position have about the same value. This is because the goal reward is discounted by gamma at every step, so by the time it reaches the starting position it is almost 0. Every action then just costs the same -0.1 step penalty, so the arrow at the start does not point toward the goal, and keep the original action. Only the cells close to the goal still point to it. Value iteration still converges with less iteration but to a wrong policy. This shows that gamma controls how far ahead value iteration the path is optimizing for.

ii).

Each step has a step cost of 0.1. When gamma is 1, value iteration still converges because the total reward is $0.9 - 0.1n$, where $n$ is the number of steps before reaching the goal. The 0.9 is the reward for the final step into the goal, and every extra step is penalized by 0.1. Every cell can reach a terminal state (goal or lava), and looping is penalized, so the values stay finite. If both the goal and the lava are removed, the agent can never end the episode, so each iteration lowers the value by another 0.1 and value iteration runs until the 500-iteration limit without converging. Note: if only the goal is removed and the lava is kept, it still converges, because walking into the lava costs a finite amount, which is better than looping forever at an infinite cost. If gamma is greater than about 1.11 (1/0.9), the discounted future reward outweighs the step cost, so staying in place keeps increasing the value and it diverges.

c).

| $\delta$ | Number of iterations |
| --- | --- |
| 1 | 1 |
| 0.1 | 4 |
| 0.01 | 6 |
| 0.001 | 7 |
| 0.0001 | 8 |

As delta decreases, value iteration takes more iterations to converge. After
each iteration, it checks the largest change in value of any cell
(`max_diff`), and it terminates once this change is less than or equal to
delta. So delta controls the threshold when the solution is considered
converged. Note the number of iteration increase is not linear.

d).

The default configuration for gamma is 0.95 and the slip to be 0.05. With the
following grid setup, a converging solution is reached with a total of 136
iterations.

```bash
uv run examples/value_iteration_update_viz_example.py -w 4 -H 4 -il '(1,1)' -gl '[(4,4)]' -ll '[]' -W '[(1,2),(2,1),(2,2)]' --skip
```

![Initial Policy Output](figs/iteration1.png)
![Final Policy Output](figs/iteration136.png)

i).

The values in the cell the initial state cannot reach is not 0. The value is
computed from the discounted reward if it reach the goal instead of if the
initial state could reach the point.

ii).

The initial state does converge to $-2$.

The Bellman expectation equation for the value of a state $s$ under a policy
$\pi$ is [1]:

$$
v_\pi(s) = \sum_{a \in \mathcal{A}} \pi(a \mid s) \left( r(s, a) + \gamma \sum_{s' \in \mathcal{S}} T(s' \mid s, a)\, v_\pi(s') \right)
$$

Since every action (including slips) lands back in $s_0$, $T(s_0 \mid s_0, a) = 1$
and $r(s_0, a) = -0.1$ for every action, so the only non-zero term is
$-0.1 + \gamma\, v(s_0)$:

$$
v(s_0) = -0.1 + \gamma\, v(s_0)
$$

Solving with $\gamma = 0.95$:

$$
v(s_0) = \frac{-0.1}{1 - 0.95} = -2
$$

So $v(s_0)$ converges to $-2$, which matches the simulation ($-1.998$ after 136
iterations).

e).

The command used for this section is:

```bash
uv run examples/value_iteration_update_viz_example.py -w <W> -H <H>
```

i).

| Grid size | Number of states | Time (s) |
| --- | --- | --- |
| 5 x 5 | 24 | 0.1567 |
| 10 x 10 | 99 | 0.7206 |
| 15 x 15 | 224 | 1.6674 |
| 20 x 20 | 399 | 3.1037 |
| 25 x 25 | 624 | 5.4047 |

The total time in time increase for each grid world increase approx. linear when
increasing the number of states.

ii).

When analyzing the `run_vi_histories()` function, which is also the main loop,
there are three for loops that are involved:

```text
Loop Terminating Condition:
  If max_diff <= delta or beyond max iteration

for each state s do
  for each action a do
    for each state s' do
      add P(s'|s,a) (R(s,a,s') + gamma * V_{k-1}[s'])
```

When computing the sum over the next states', it uses:

```py
for s_prime in self.trans_dict[s][a].keys():
```

In the pseudocode, this sums over every possible next state $s' \in S$. Since
$V_{k-1}[s']$ can be obtained in constant time(assumption), each term
$P(s' \mid s,a)(R + \gamma V_{k-1}[s'])$ is $O(1)$, so each `get_q_value` call
is $O(|S|)$. Repeating this for every action and every state, one iteration is

$$
O(|S| \cdot |A| \cdot |S|) = O(|S|^2 |A|)
$$

iii).

The actual runtime and the big O analysis do not agree with each other. The
observed runtime is closer to $O(|S||A|)$ instead of $O(|S|^2|A|)$. In the
gridworld, each action only has 3 possible next states (the intended move and
two slips), so every other next state has probability 0 and adds nothing to
the sum.

```py
for s_prime in self.trans_dict[s][a].keys():
```

This implementation only loops over the next states stored in `trans_dict`,
so the zero cases are skipped and each iteration is $O(|S||A|)$. The
runtime grows slightly faster than linear because larger grids need more
iterations to converge.

## Part II

a).

I don't think we can apply the value iteration algorithm. The challenge with
OpenAI Gym is that there is a possibly infinite number of configurations. Using
the value iteration algorithm, we are not able to compute every state in every
iteration, since this is a continuous state space problem.

On the other hand, Q-learning is model-free. It does not need
$P(s' \mid s,a)$ and does not iterate through all the future states. It only updates
the states it actually visits, using sampled transitions $(s, a, r, s')$:

$$
Q(s,a) \leftarrow Q(s,a) + \alpha\big(r + \gamma \max_{a'} Q(s',a') - Q(s,a)\big)
$$

So Q-learning can solve the problem presented in OpenAI Gym.

b).

![Epsilon = 0.99](figs/epsilon_0_99.png)
![Epsilon = 0.5](figs/epsilon_0_5.png)
![Epsilon = 0.01](figs/epsilon_0_01.png)

When epsilon is 0.99, the Q-learning agent behaves the same as the random
agent. Both end at around $-590$.

When epsilon is 0.5, the Q-learning agent performs the best. Its cumulative
reward curve becomes flatter after the first few episodes and ends at around
$-365$, compared to around $-570$ for the random agent.

When epsilon is 0.01, the Q-learning agent is only slightly better than the
random agent (around $-490$). It is similar to the random agent for the first
30 episodes and only starts to pull ahead after that.

i).

When epsilon is 1, the agent always picks a random action, so it behaves
exactly like the random agent with some variance in the output. The Q-values are still
updated, but the agent never uses them to choose actions, so its performance
never improves.

ii).

When epsilon is 0, the agent always picks the action with the highest
Q-value and never explores new action. All Q-values start at 0 and every step
gives $-0.1$. This still pushes it to explore a little, but slowly, so it takes a long
time to find the goal.

c).

![alpha = 0.99](figs/alpha_0_99.png)
![alpha = 0.5](figs/alpha_0_5.png)
![alpha = 0.01](figs/alpha_0_01.png)

When the learning rate is very small ($\alpha = 0.01$), the agent barely learns.
Its cumulative reward keeps decreasing linearly and ends even worse than the
random agent (around $-725$ vs $-590$), because each update only moves the
Q-value 1% toward the new estimate.

The bigger the learning rate, the faster the agent learns. With
$\alpha = 0.5$ and $\alpha = 0.99$ the curve flattens out, and $\alpha = 0.99$
learns the fastest (around $-280$ after 60 episodes).

A large learning rate can make the updates unstable, since each new sample
almost replaces the old Q-value instead of averaging with it.

d).

![exploration uniform](figs/uniform.png)
![exploration softmax](figs/softmax.png)

When the exploration method is set to uniform, the model either exploits (picks
the action with the highest Q-value) or explores (picks a random action) based on
the epsilon setting. Softmax converts the Q-values into probabilities, and since
in our example the Q-values are very close to each other, the agent behaves like
the random agent picking the next move.

e).

Annealing is an option to dynamically update the alpha and the epsilon after
every step and episode, so over time it lowers the alpha and epsilon. At the
start, the agent explores a lot and has a high learning rate. Towards the end,
both are lower, so the agent mostly follows what it has learned and noisy
samples do not change the Q-values much. What I observe at the end is in the visualizer,
it picks the best route with less variance.

f).

![no route grid map](figs/vis_no_route.png)
![no route score](figs/agent_no_route.png)

Since the agent is blocked, there is nowhere the agent can go. All the other
cells stay at a value of 0, and the score keeps decreasing at the start position.

## References

[1] R. Salakhutdinov, "Lecture 3: Exact Methods (Planning by Dynamic Programming)," 10-703 Deep Reinforcement Learning, Carnegie Mellon University. [Online]. Available: https://www.cs.cmu.edu/~rsalakhu/10703/Lectures/Lecture3_exactmethods.pdf
