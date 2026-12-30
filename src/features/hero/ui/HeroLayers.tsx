export const HTML_CODE = `<section id="hero">
  <div class="workspace">
    <aside class="nav"></aside>
    <main>
      <article>
        <ul>
          <li></li>
        </ul>
      </article>
    </main>
  </div>
</section>`;

export const JAVA_CODE = `@RestController
@RequestMapping("/api/v1/projects")
public class ProjectController {
    private final ProjectService service;

    @GetMapping("/{id}")
    public ProjectDto get(@PathVariable UUID id) {
        return service.find(id);
    }
}`;

export const PYTHON_CODE = `async def stream(model, prompt):
    async for token in model.generate(prompt):
        yield token`;

export const GPUI_CODE = `struct Hero {
    name: SharedString,
}

impl Render for Hero {
    fn render(
        &mut self,
        _w: &mut Window,
        _cx: &mut Context<Self>,
    ) -> impl IntoElement {
        div()
            .flex()
            .justify_center()
            .child(self.name.clone())
    }
}`;

export const BURN_CODE = `use burn::{nn::{Linear, Relu}, prelude::*};

#[derive(Module, Debug)]
pub struct Model<B: Backend> {
    fc1: Linear<B>,
    fc2: Linear<B>,
    act: Relu,
}

impl<B: Backend> Model<B> {
    pub fn forward(&self, x: Tensor<B, 2>) -> Tensor<B, 2> {
        let x = self.act.forward(self.fc1.forward(x));
        self.fc2.forward(x)
    }
}`;

export const TS_HOOK_CODE = `export function useParallax(depth: number) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return onScroll((y) => {
      el.style.transform = \`translate3d(0, \${-y * depth}px, 0)\`;
    });
  }, [depth]);

  return ref;
}`;

export const SHADER_CODE = `// fragment shader: ascii luminance pass
float luma = dot(color.rgb, vec3(0.299, 0.587, 0.114));
int idx = int(clamp(luma * 9.0, 0.0, 8.0));
fragColor = vec4(sampleGlyph(idx, uv), 1.0);`;

export const LUA_CODE = `local RunService = game:GetService("RunService")

RunService.Heartbeat:Connect(function(dt: number)
    local alpha = 1 - math.exp(-12 * dt)
    rig.CFrame = rig.CFrame:Lerp(target, alpha)
end)`;

export const SHELL_CODE = `$ git log --oneline -3
f3a1c2d feat(hero): layered ascii parallax
8b2e4a1 fix(mobile): responsive glyph scaling
c7d9f03 perf(canvas): offscreen batch draw`;
