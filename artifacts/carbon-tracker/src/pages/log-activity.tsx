import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useCreateActivity, useListCategories, getGetFootprintSummaryQueryKey, getGetWeeklyStatsQueryKey, getListActivitiesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { CATEGORY_LABELS } from "@/lib/constants";

const formSchema = z.object({
  category: z.string().min(1, { message: "Please select a category" }),
  label: z.string().min(2, { message: "Description must be at least 2 characters" }),
  co2Kg: z.coerce.number().min(0.01, { message: "CO2 must be greater than 0" }),
  date: z.date(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function LogActivity() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: categories } = useListCategories();
  
  const createActivity = useCreateActivity({
    mutation: {
      onSuccess: () => {
        toast({
          title: "Activity logged",
          description: "Your carbon footprint has been updated.",
        });
        queryClient.invalidateQueries({ queryKey: getGetFootprintSummaryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetWeeklyStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListActivitiesQueryKey() });
        setLocation("/activities");
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to log activity. Please try again.",
          variant: "destructive",
        });
      }
    }
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      category: "",
      label: "",
      co2Kg: 0,
      date: new Date(),
      notes: "",
    },
  });

  function onSubmit(data: FormValues) {
    createActivity.mutate({
      data: {
        ...data,
        date: data.date.toISOString(),
      }
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto py-8"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-serif">Log New Activity</CardTitle>
          <CardDescription>Record an action that contributed to your carbon footprint.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="input-category">
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories?.map((cat) => (
                            <SelectItem key={cat.category} value={cat.category}>
                              {CATEGORY_LABELS[cat.category] || cat.category}
                            </SelectItem>
                          )) || (
                            <>
                              <SelectItem value="transport">Transport</SelectItem>
                              <SelectItem value="food">Food</SelectItem>
                              <SelectItem value="energy">Energy</SelectItem>
                              <SelectItem value="shopping">Shopping</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </>
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col mt-2.5">
                      <FormLabel>Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                              data-testid="input-date"
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date > new Date() || date < new Date("1900-01-01")
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="label"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 10 mile commute, Beef burger lunch..." {...field} data-testid="input-label" />
                    </FormControl>
                    <FormDescription>A brief description of what you did.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="co2Kg"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Carbon Impact (kg CO₂)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} data-testid="input-co2" />
                    </FormControl>
                    <FormDescription>Estimate the emissions in kilograms of CO2.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Any additional details..." 
                        className="resize-none" 
                        {...field} 
                        data-testid="input-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end pt-4">
                <Button 
                  type="submit" 
                  disabled={createActivity.isPending}
                  data-testid="button-submit"
                >
                  {createActivity.isPending ? "Logging..." : "Log Activity"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
