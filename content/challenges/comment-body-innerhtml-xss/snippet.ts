type Comment = {
  id: string;
  author: string;
  body: string;
  createdAt: string;
};

function requireCommentsRoot(): HTMLElement {
  const list = document.getElementById("comments");
  if (!list) {
    throw new Error("comments root is missing");
  }
  return list;
}

export function renderComment(comment: Comment): void {
  const card = document.createElement("article");
  card.dataset.commentId = comment.id;

  const author = document.createElement("strong");
  author.textContent = comment.author;

  const when = document.createElement("time");
  when.dateTime = comment.createdAt;
  when.textContent = comment.createdAt;

  const body = document.createElement("div");
  body.className = "comment-body";
  body.innerHTML = comment.body;

  card.append(author, when, body);
  requireCommentsRoot().append(card);
}
