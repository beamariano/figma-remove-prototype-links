figma.showUI(__html__, { width: 260, height: 200 });

figma.ui.onmessage = async (msg: { type: "page" | "selection" }) => {
  try {
    const collectNodes = (node: SceneNode): SceneNode[] => {
      const result: SceneNode[] = [node];
      if ("children" in node) {
        for (const child of node.children) {
          result.push(...collectNodes(child));
        }
      }
      return result;
    };

    const roots: ReadonlyArray<SceneNode> =
      msg.type === "page"
        ? figma.currentPage.children.flatMap(collectNodes)
        : Array.from(figma.currentPage.selection).flatMap(collectNodes);

    let count = 0;

    for (const node of roots) {
      if ("reactions" in node && node.reactions.length > 0) {
        const filtered: Reaction[] = node.reactions.filter(
          (r: Reaction) => !(r.action && r.action.type === "URL"),
        );
        if (filtered.length !== node.reactions.length) {
          await node.setReactionsAsync(filtered);
          count++;
        }
      }
    }

    figma.notify(`Done! Removed links from ${count} node(s).`);
  } catch (e) {
    figma.notify(`Error: ${e instanceof Error ? e.message : "Something went wrong"}`, { error: true });
  }
};
