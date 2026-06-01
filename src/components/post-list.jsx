import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addPost, fetchPosts, fetchTags } from "../api/api";
import "../../src/App.css";

const postlist = () => {
  const {
    data: postData,
    isLoading,
    isError,
    error,
    // eslint-disable-next-line react-hooks/rules-of-hooks
  } = useQuery({
    queryKey: ["posts"],
    queryFn: fetchPosts,
  });

  const queryClient = useQueryClient({});

  const {
    mutate,
    isError: IsPostError,
    isPending,
    error: postError,
    reset,
  } = useMutation({
    mutationFn: addPost,
    onMutate: () => {
      return { id: 1 };
    },
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: ["posts"],
        exact: true,
      }), 
    },
  });

  const { data: tagsData } = useQuery({
    queryKey: ["tags"],
    queryFn: fetchTags,
    staleTime:Infinity
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const title = formData.get("title");
    const tags = [...formData.keys()].filter(
      (key) => formData.get(key) === "on",
    );

    if (!tags || !title) return;
    mutate({ id: postData.length + 1, title, tags });

    e.target.reset();
  };

  return (
    <div className="container">
      <form onSubmit={handleSubmit}>
        <input type="text" name="title" />
        <div className="tags">
          {tagsData?.map((tag, index) => {
            return (
              <div key={index}>
                <input type="checkbox" name={tag} id={tag} />
                <label htmlFor={tag}>{tag}</label>
              </div>
            );
          })}
        </div>
        <button>post</button>
      </form>
      {isLoading && <p>....loading....</p>}
      {isError && <p>{error?.message}</p>}
      {postData?.map((post) => {
        return (
          <div key={post.id} className="post">
            <div>{post.title}</div>
            {post.tags.map((tag) => {
              return (
                <span key={tag} className="tag">
                  {tag}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export default postlist;
